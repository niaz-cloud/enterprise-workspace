import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma, TaskStatus } from "@/generated/prisma/client";
import { taskRepository } from "@/features/projects/repository/task-repository";
import { projectRepository } from "@/features/projects/repository/project-repository";
import { logPmActivity, PM_ENTITY } from "@/features/projects/lib/activity";
import { projectNotifications } from "@/features/projects/lib/notifications";
import type { TaskInput, TaskFilterInput, TimeEntryInput } from "@/features/projects/validation/schemas";
import type { ChecklistItem } from "@/features/projects/types";

function taskData(input: TaskInput): Prisma.TaskUpdateInput {
  return {
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    storyPoints: input.storyPoints,
    startDate: input.startDate,
    dueDate: input.dueDate,
    estimatedHours: input.estimatedHours,
    actualHours: input.actualHours,
    labels: input.labels,
    assignee: input.assigneeId ? { connect: { id: input.assigneeId } } : { disconnect: true },
    sprint: input.sprintId ? { connect: { id: input.sprintId } } : { disconnect: true },
  };
}

export const taskService = {
  board(projectId: string, filter?: TaskFilterInput) {
    return taskRepository.board(projectId, filter);
  },
  getDetail(id: string) {
    return taskRepository.findDetail(id);
  },

  async create(projectId: string, input: TaskInput, userId: string) {
    const boardOrder = (await taskRepository.maxBoardOrder(projectId, input.status)) + 1;
    const task = await taskRepository.create({
      ...(taskData(input) as Prisma.TaskCreateInput),
      project: { connect: { id: projectId } },
      boardOrder,
      ...(userId ? { reporter: { connect: { id: userId } } } : {}),
    });
    await logPmActivity(db, {
      entity: PM_ENTITY.TASK,
      entityId: task.id,
      action: "task.created",
      userId,
      metadata: { projectId, title: input.title },
    });
    if (input.assigneeId && input.assigneeId !== userId) {
      void projectNotifications.taskAssigned({ assigneeId: input.assigneeId, title: input.title, projectId, taskId: task.id, actorId: userId });
    }
    return task;
  },

  async update(id: string, input: TaskInput, userId: string) {
    const existing = await taskRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Task not found");
    await taskRepository.update(id, taskData(input));
    await logPmActivity(db, { entity: PM_ENTITY.TASK, entityId: id, action: "task.updated", userId });

    if (input.assigneeId && input.assigneeId !== existing.assigneeId && input.assigneeId !== userId) {
      void projectNotifications.taskAssigned({
        assigneeId: input.assigneeId,
        title: input.title,
        projectId: existing.projectId,
        taskId: id,
        actorId: userId,
      });
    }
  },

  async move(id: string, status: TaskStatus, boardOrder: number, userId: string) {
    const existing = await taskRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Task not found");
    await taskRepository.move(id, status, boardOrder);
    if (status !== existing.status) {
      await logPmActivity(db, {
        entity: PM_ENTITY.TASK,
        entityId: id,
        action: "task.status_changed",
        userId,
        metadata: { from: existing.status, to: status },
      });
    }
  },

  async delete(id: string, userId: string) {
    const existing = await taskRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Task not found");
    await taskRepository.delete(id);
    await logPmActivity(db, { entity: PM_ENTITY.TASK, entityId: id, action: "task.deleted", userId });
  },

  async addComment(taskId: string, body: string, userId: string) {
    const task = await taskRepository.findRaw(taskId);
    if (!task) throw ApiError.notFound("Task not found");
    const comment = await taskRepository.addComment({
      task: { connect: { id: taskId } },
      body,
      ...(userId ? { author: { connect: { id: userId } } } : {}),
    });
    await logPmActivity(db, { entity: PM_ENTITY.TASK, entityId: taskId, action: "task.commented", userId });
    const ids = await projectRepository.memberUserIds(task.projectId);
    void projectNotifications.commentAdded({ userIds: ids, taskTitle: task.title, projectId: task.projectId, taskId, actorId: userId });
    return comment;
  },

  async updateChecklist(id: string, items: ChecklistItem[]) {
    const existing = await taskRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Task not found");
    await taskRepository.updateChecklist(id, items as unknown as Prisma.InputJsonValue);
  },

  /* ---------------------------- Time entries --------------------------- */
  async addTimeEntry(projectId: string, input: TimeEntryInput, userId: string) {
    await taskRepository.addTimeEntry({
      project: { connect: { id: projectId } },
      user: { connect: { id: userId } },
      minutes: input.minutes,
      spentOn: input.spentOn ?? new Date(),
      billable: input.billable,
      note: input.note,
      ...(input.taskId ? { task: { connect: { id: input.taskId } } } : {}),
    });
    await logPmActivity(db, { entity: PM_ENTITY.PROJECT, entityId: projectId, action: "time.logged", userId, metadata: { minutes: input.minutes } });
  },
  listTimeEntries(projectId: string) {
    return taskRepository.listTimeEntries(projectId);
  },
  timeSummary(projectId: string) {
    return taskRepository.timeSummary(projectId);
  },
};
