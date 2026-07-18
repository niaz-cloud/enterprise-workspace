import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma } from "@/generated/prisma/client";
import { projectRepository } from "@/features/projects/repository/project-repository";
import { logPmActivity, PM_ENTITY } from "@/features/projects/lib/activity";
import { projectNotifications } from "@/features/projects/lib/notifications";
import type {
  ProjectInput,
  ProjectFilterInput,
  SprintInput,
  MilestoneInput,
} from "@/features/projects/validation/schemas";
import type { ProjectMemberRole } from "@/generated/prisma/client";

function projectData(input: ProjectInput): Prisma.ProjectUpdateInput {
  return {
    name: input.name,
    description: input.description,
    status: input.status,
    priority: input.priority,
    budget: input.budget,
    currency: input.currency,
    startDate: input.startDate,
    endDate: input.endDate,
    estimatedCompletion: input.estimatedCompletion,
    progress: input.progress,
    client: { connect: { id: input.clientId } },
    manager: input.managerId ? { connect: { id: input.managerId } } : { disconnect: true },
  };
}

export const projectService = {
  list(filter: ProjectFilterInput) {
    return projectRepository.list(filter);
  },
  getDetail(id: string) {
    return projectRepository.findDetail(id);
  },
  listAssignableUsers() {
    return projectRepository.listAssignableUsers();
  },
  listForClient(clientId: string) {
    return projectRepository.listForClient(clientId);
  },

  async create(input: ProjectInput, userId: string) {
    const project = await projectRepository.create({
      ...(projectData(input) as Prisma.ProjectCreateInput),
      createdById: userId || null,
    });
    await logPmActivity(db, {
      entity: PM_ENTITY.PROJECT,
      entityId: project.id,
      action: "project.created",
      userId,
      metadata: { name: input.name },
    });
    return project;
  },

  async update(id: string, input: ProjectInput, userId: string) {
    const existing = await projectRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Project not found");
    await projectRepository.update(id, projectData(input));
    await logPmActivity(db, { entity: PM_ENTITY.PROJECT, entityId: id, action: "project.updated", userId });

    if (input.status === "COMPLETED" && existing.status !== "COMPLETED") {
      const ids = await projectRepository.memberUserIds(id);
      void projectNotifications.projectCompleted({ userIds: ids, projectName: input.name, projectId: id, actorId: userId });
    }
  },

  async setArchived(id: string, archived: boolean, userId: string) {
    const existing = await projectRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Project not found");
    await projectRepository.setArchived(id, archived);
    await logPmActivity(db, {
      entity: PM_ENTITY.PROJECT,
      entityId: id,
      action: archived ? "project.archived" : "project.restored",
      userId,
    });
  },

  /* ------------------------------ Members ------------------------------ */
  async addMember(projectId: string, memberUserId: string, role: ProjectMemberRole, actorId: string) {
    const member = await projectRepository.addMember({
      project: { connect: { id: projectId } },
      user: { connect: { id: memberUserId } },
      role,
    });
    await logPmActivity(db, { entity: PM_ENTITY.PROJECT, entityId: projectId, action: "member.added", userId: actorId });
    return member;
  },
  async removeMember(memberId: string, projectId: string, actorId: string) {
    await projectRepository.removeMember(memberId);
    await logPmActivity(db, { entity: PM_ENTITY.PROJECT, entityId: projectId, action: "member.removed", userId: actorId });
  },

  /* ------------------------------ Sprints ------------------------------ */
  async createSprint(projectId: string, input: SprintInput, userId: string) {
    const sprint = await projectRepository.createSprint({
      project: { connect: { id: projectId } },
      name: input.name,
      goal: input.goal,
      startDate: input.startDate,
      endDate: input.endDate,
      status: input.status,
    });
    await logPmActivity(db, { entity: PM_ENTITY.SPRINT, entityId: sprint.id, action: "sprint.created", userId });
    return sprint;
  },

  async updateSprint(id: string, input: SprintInput, userId: string) {
    const existing = await projectRepository.findSprint(id);
    if (!existing) throw ApiError.notFound("Sprint not found");
    await projectRepository.updateSprint(id, {
      name: input.name,
      goal: input.goal,
      startDate: input.startDate,
      endDate: input.endDate,
      status: input.status,
    });
    await logPmActivity(db, { entity: PM_ENTITY.SPRINT, entityId: id, action: "sprint.updated", userId });

    if (input.status !== existing.status) {
      const ids = await projectRepository.memberUserIds(existing.projectId);
      if (input.status === "ACTIVE") {
        void projectNotifications.sprintStarted({ userIds: ids, sprintName: input.name, projectId: existing.projectId, actorId: userId });
      } else if (input.status === "COMPLETED") {
        void projectNotifications.sprintCompleted({ userIds: ids, sprintName: input.name, projectId: existing.projectId, actorId: userId });
      }
    }
  },

  /* ----------------------------- Milestones ---------------------------- */
  listMilestones(projectId: string) {
    return projectRepository.listMilestones(projectId);
  },
  async createMilestone(projectId: string, input: MilestoneInput, userId: string) {
    const m = await projectRepository.createMilestone({
      project: { connect: { id: projectId } },
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      status: input.status,
    });
    await logPmActivity(db, { entity: PM_ENTITY.MILESTONE, entityId: m.id, action: "milestone.created", userId });
    return m;
  },
  async updateMilestone(id: string, input: MilestoneInput, userId: string) {
    await projectRepository.updateMilestone(id, {
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      status: input.status,
    });
    await logPmActivity(db, { entity: PM_ENTITY.MILESTONE, entityId: id, action: "milestone.updated", userId });
  },
  async deleteMilestone(id: string, userId: string) {
    await projectRepository.deleteMilestone(id);
    await logPmActivity(db, { entity: PM_ENTITY.MILESTONE, entityId: id, action: "milestone.deleted", userId });
  },
};
