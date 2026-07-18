"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { leadService } from "@/features/leads/services/lead-service";
import {
  updateStatusSchema,
  assignLeadSchema,
  addNoteSchema,
} from "@/features/leads/validation/lead-schemas";

export type ActionResult = { ok: true } | { ok: false; error: string };

type Guard =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string };

async function requireLeadManager(): Promise<Guard> {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_LEADS);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: "You don't have permission to manage leads." };
  return { ok: true, user };
}

function revalidateLead(leadId: string) {
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin");
}

function toError(error: unknown, fallback: string): ActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

export async function updateLeadStatusAction(
  leadId: string,
  status: unknown
): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  const parsed = updateStatusSchema.safeParse({ status });
  if (!parsed.success) return { ok: false, error: "Invalid status value." };

  try {
    await leadService.updateStatus(leadId, parsed.data.status, guard.user.id);
    revalidateLead(leadId);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to update status.");
  }
}

export async function assignLeadAction(
  leadId: string,
  assignedUserId: unknown
): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  const parsed = assignLeadSchema.safeParse({ assignedUserId });
  if (!parsed.success) return { ok: false, error: "Invalid assignee." };

  try {
    await leadService.assign(leadId, parsed.data.assignedUserId, guard.user.id);
    revalidateLead(leadId);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to assign lead.");
  }
}

export async function addLeadNoteAction(
  leadId: string,
  note: unknown
): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  const parsed = addNoteSchema.safeParse({ note });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.flatten().fieldErrors.note?.[0] ?? "Invalid note." };
  }

  try {
    await leadService.addNote(leadId, parsed.data.note, guard.user.id);
    revalidateLead(leadId);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to add note.");
  }
}

export async function archiveLeadAction(leadId: string): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  try {
    await leadService.setArchived(leadId, true, guard.user.id);
    revalidateLead(leadId);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to archive lead.");
  }
}

export async function restoreLeadAction(leadId: string): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  try {
    await leadService.setArchived(leadId, false, guard.user.id);
    revalidateLead(leadId);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to restore lead.");
  }
}

export async function deleteLeadAction(leadId: string): Promise<ActionResult> {
  const guard = await requireLeadManager();
  if (!guard.ok) return guard;

  try {
    await leadService.delete(leadId, guard.user.id);
    revalidatePath("/admin/leads");
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete lead.");
  }
}
