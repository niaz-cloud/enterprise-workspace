"use server";

import { revalidatePath } from "next/cache";

import { requireSales } from "@/features/sales/lib/guard";
import { PERMISSIONS } from "@/lib/permissions";
import { proposalService } from "@/features/sales/services/proposal-service";
import { proposalSchema, proposalStatusSchema } from "@/features/sales/validation/schemas";
import { type ActionResult, actionError } from "@/features/sales/lib/action-result";

function revalidateProposals(id?: string) {
  revalidatePath("/admin/sales", "layout");
  revalidatePath("/admin/sales/proposals", "layout");
  if (id) revalidatePath(`/admin/sales/proposals/${id}`, "layout");
}

export async function createProposalAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  const parsed = proposalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const p = await proposalService.create(parsed.data, guard.user.id);
    revalidateProposals();
    return { ok: true, id: p.id, message: "Proposal created" };
  } catch (e) {
    return actionError(e, "Failed to create proposal.");
  }
}

export async function updateProposalAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  const parsed = proposalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await proposalService.update(id, parsed.data, guard.user.id);
    revalidateProposals(id);
    return { ok: true, id, message: "Proposal updated" };
  } catch (e) {
    return actionError(e, "Failed to update proposal.");
  }
}

export async function setProposalStatusAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  const parsed = proposalStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid status." };
  try {
    const result = await proposalService.setStatus(id, parsed.data.status, guard.user.id);
    revalidateProposals(id);
    if (result) {
      revalidatePath("/admin/projects", "layout");
      revalidatePath("/admin/clients", "layout");
      return { ok: true, id: result.projectId, message: "Proposal accepted — client onboarded" };
    }
    return { ok: true, id, message: "Status updated" };
  } catch (e) {
    return actionError(e, "Failed to update status.");
  }
}

export async function duplicateProposalAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  try {
    const p = await proposalService.duplicate(id, guard.user.id);
    revalidateProposals();
    return { ok: true, id: p.id, message: "Proposal duplicated" };
  } catch (e) {
    return actionError(e, "Failed to duplicate proposal.");
  }
}

export async function newProposalVersionAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  try {
    const p = await proposalService.newVersion(id, guard.user.id);
    revalidateProposals();
    return { ok: true, id: p.id, message: "New version created" };
  } catch (e) {
    return actionError(e, "Failed to create version.");
  }
}

export async function deleteProposalAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_PROPOSALS);
  if (!guard.ok) return guard;
  try {
    await proposalService.delete(id, guard.user.id);
    revalidateProposals();
    return { ok: true, message: "Proposal deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete proposal.");
  }
}
