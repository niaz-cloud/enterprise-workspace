"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { applicationService } from "@/features/careers/services/application-service";
import {
  updateApplicationStatusSchema,
  addCandidateNoteSchema,
  scheduleInterviewSchema,
} from "@/features/careers/validation/application-schemas";

export type AppActionResult = { ok: true } | { ok: false; error: string };

type Guard = { ok: true; user: SessionUser } | { ok: false; error: string };

async function requireCareerManager(): Promise<Guard> {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: "You don't have permission to manage careers." };
  return { ok: true, user };
}

function revalidateApp(id: string) {
  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${id}`);
  revalidatePath("/admin");
}

function toError(error: unknown, fallback: string): AppActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

export async function updateApplicationStatusAction(
  id: string,
  status: unknown
): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;

  const parsed = updateApplicationStatusSchema.safeParse({ status });
  if (!parsed.success) return { ok: false, error: "Invalid status value." };

  try {
    await applicationService.updateStatus(id, parsed.data.status as never, guard.user.id);
    revalidateApp(id);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to update status.");
  }
}

export async function addApplicationNoteAction(
  id: string,
  note: unknown
): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;

  const parsed = addCandidateNoteSchema.safeParse({ note });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.flatten().fieldErrors.note?.[0] ?? "Invalid note." };
  }

  try {
    await applicationService.addNote(id, parsed.data.note, guard.user.id);
    revalidateApp(id);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to add note.");
  }
}

export async function scheduleInterviewAction(
  id: string,
  input: unknown
): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;

  const parsed = scheduleInterviewSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please provide a valid interview type and date/time." };
  }

  try {
    await applicationService.scheduleInterview(id, parsed.data, guard.user.id);
    revalidateApp(id);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to schedule interview.");
  }
}

export async function archiveApplicationAction(id: string): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    await applicationService.setArchived(id, true, guard.user.id);
    revalidateApp(id);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to archive application.");
  }
}

export async function restoreApplicationAction(id: string): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    await applicationService.setArchived(id, false, guard.user.id);
    revalidateApp(id);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to restore application.");
  }
}

export async function deleteApplicationAction(id: string): Promise<AppActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    await applicationService.deleteApplication(id, guard.user.id);
    revalidatePath("/admin/applications");
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete application.");
  }
}
