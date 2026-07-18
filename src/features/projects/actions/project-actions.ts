"use server";

import { revalidatePath } from "next/cache";

import { requirePm } from "@/features/projects/lib/guard";
import { projectService } from "@/features/projects/services/project-service";
import {
  projectSchema,
  memberSchema,
  sprintSchema,
  milestoneSchema,
} from "@/features/projects/validation/schemas";
import { type ActionResult, actionError } from "@/features/projects/lib/action-result";

function revalidateProject(id?: string) {
  revalidatePath("/admin/projects", "layout");
  if (id) revalidatePath(`/admin/projects/${id}`, "layout");
}

export async function createProjectAction(input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const project = await projectService.create(parsed.data, guard.user.id);
    revalidateProject();
    return { ok: true, id: project.id, message: "Project created" };
  } catch (e) {
    return actionError(e, "Failed to create project.");
  }
}

export async function updateProjectAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await projectService.update(id, parsed.data, guard.user.id);
    revalidateProject(id);
    return { ok: true, id, message: "Project updated" };
  } catch (e) {
    return actionError(e, "Failed to update project.");
  }
}

export async function archiveProjectAction(id: string, archived: boolean): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  try {
    await projectService.setArchived(id, archived, guard.user.id);
    revalidateProject(id);
    return { ok: true, message: archived ? "Project archived" : "Project restored" };
  } catch (e) {
    return actionError(e, "Failed to update project.");
  }
}

/* ------------------------------ Members ------------------------------ */
export async function addMemberAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Select a user and role." };
  try {
    await projectService.addMember(projectId, parsed.data.userId, parsed.data.role, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Member added" };
  } catch (e) {
    return actionError(e, "Failed to add member (already on the project?).");
  }
}

export async function removeMemberAction(memberId: string, projectId: string): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  try {
    await projectService.removeMember(memberId, projectId, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Member removed" };
  } catch (e) {
    return actionError(e, "Failed to remove member.");
  }
}

/* ------------------------------ Sprints ------------------------------ */
export async function createSprintAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = sprintSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await projectService.createSprint(projectId, parsed.data, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Sprint created" };
  } catch (e) {
    return actionError(e, "Failed to create sprint.");
  }
}

export async function updateSprintAction(id: string, projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = sprintSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await projectService.updateSprint(id, parsed.data, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Sprint updated" };
  } catch (e) {
    return actionError(e, "Failed to update sprint.");
  }
}

/* ----------------------------- Milestones ---------------------------- */
export async function createMilestoneAction(projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = milestoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await projectService.createMilestone(projectId, parsed.data, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Milestone added" };
  } catch (e) {
    return actionError(e, "Failed to add milestone.");
  }
}

export async function updateMilestoneAction(id: string, projectId: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  const parsed = milestoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await projectService.updateMilestone(id, parsed.data, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Milestone updated" };
  } catch (e) {
    return actionError(e, "Failed to update milestone.");
  }
}

export async function deleteMilestoneAction(id: string, projectId: string): Promise<ActionResult> {
  const guard = await requirePm();
  if (!guard.ok) return guard;
  try {
    await projectService.deleteMilestone(id, guard.user.id);
    revalidateProject(projectId);
    return { ok: true, message: "Milestone deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete milestone.");
  }
}
