"use server";

import { revalidatePath } from "next/cache";

import { PERMISSIONS } from "@/lib/permissions";
import { requirePm } from "@/features/projects/lib/guard";
import { taskService } from "@/features/projects/services/task-service";
import {
  taskSchema,
  moveTaskSchema,
  commentSchema,
  checklistSchema,
  timeEntrySchema,
} from "@/features/projects/validation/schemas";
import { type ActionResult, actionError } from "@/features/projects/lib/action-result";

function revalidate(projectId: string) {
  revalidatePath(`/admin/projects/${projectId}`, "layout");
}

export async function getTaskDetailAction(id: string) {
  const guard = await requirePm(PERMISSIONS.VIEW_PROJECTS);
  if (!guard.ok) return null;
  return taskService.getDetail(id);
}

export async function createTaskAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = taskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const task = await taskService.create(projectId, parsed.data, guard.user.id);
    revalidate(projectId);
    return { ok: true, id: task.id, message: "Task created" };
  } catch (e) {
    return actionError(e, "Failed to create task.");
  }
}

export async function updateTaskAction(id: string, projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = taskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await taskService.update(id, parsed.data, guard.user.id);
    revalidate(projectId);
    return { ok: true, id, message: "Task updated" };
  } catch (e) {
    return actionError(e, "Failed to update task.");
  }
}

export async function moveTaskAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = moveTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid move." };
  try {
    await taskService.move(parsed.data.id, parsed.data.status, parsed.data.boardOrder, guard.user.id);
    revalidate(projectId);
    return { ok: true };
  } catch (e) {
    return actionError(e, "Failed to move task.");
  }
}

export async function deleteTaskAction(id: string, projectId: string): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  try {
    await taskService.delete(id, guard.user.id);
    revalidate(projectId);
    return { ok: true, message: "Task deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete task.");
  }
}

export async function addTaskCommentAction(taskId: string, projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Comment cannot be empty." };
  try {
    await taskService.addComment(taskId, parsed.data.body, guard.user.id);
    revalidate(projectId);
    return { ok: true, message: "Comment added" };
  } catch (e) {
    return actionError(e, "Failed to add comment.");
  }
}

export async function updateChecklistAction(taskId: string, projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = checklistSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid checklist." };
  try {
    await taskService.updateChecklist(taskId, parsed.data.items);
    revalidate(projectId);
    return { ok: true };
  } catch (e) {
    return actionError(e, "Failed to update checklist.");
  }
}

export async function addTimeEntryAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_TASKS);
  if (!guard.ok) return guard;
  const parsed = timeEntrySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Enter valid time." };
  try {
    await taskService.addTimeEntry(projectId, parsed.data, guard.user.id);
    revalidate(projectId);
    return { ok: true, message: "Time logged" };
  } catch (e) {
    return actionError(e, "Failed to log time.");
  }
}
