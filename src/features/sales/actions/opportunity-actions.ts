"use server";

import { revalidatePath } from "next/cache";

import { requireSales } from "@/features/sales/lib/guard";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { opportunitySchema, moveOpportunitySchema } from "@/features/sales/validation/schemas";
import { type ActionResult, actionError } from "@/features/sales/lib/action-result";

function revalidateSales(id?: string) {
  revalidatePath("/admin/sales", "layout");
  if (id) revalidatePath(`/admin/sales/opportunities/${id}`, "layout");
}

export async function createOpportunityAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales();
  if (!guard.ok) return guard;
  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const opp = await opportunityService.create(parsed.data, guard.user.id);
    revalidateSales();
    return { ok: true, id: opp.id, message: "Opportunity created" };
  } catch (e) {
    return actionError(e, "Failed to create opportunity.");
  }
}

export async function updateOpportunityAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales();
  if (!guard.ok) return guard;
  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await opportunityService.update(id, parsed.data, guard.user.id);
    revalidateSales(id);
    return { ok: true, id, message: "Opportunity updated" };
  } catch (e) {
    return actionError(e, "Failed to update opportunity.");
  }
}

export async function moveOpportunityAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales();
  if (!guard.ok) return guard;
  const parsed = moveOpportunitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid move." };
  try {
    await opportunityService.move(parsed.data.id, parsed.data.stage, parsed.data.boardOrder, guard.user.id);
    revalidateSales();
    return { ok: true, message: "Deal moved" };
  } catch (e) {
    return actionError(e, "Failed to move deal.");
  }
}

export async function deleteOpportunityAction(id: string): Promise<ActionResult> {
  const guard = await requireSales();
  if (!guard.ok) return guard;
  try {
    await opportunityService.delete(id, guard.user.id);
    revalidateSales();
    return { ok: true, message: "Opportunity deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete opportunity.");
  }
}

export async function convertLeadAction(leadId: string): Promise<ActionResult> {
  const guard = await requireSales();
  if (!guard.ok) return guard;
  try {
    const opp = await opportunityService.createFromLead(leadId, guard.user.id);
    revalidateSales();
    revalidatePath("/admin/leads", "layout");
    return { ok: true, id: opp.id, message: "Lead converted to opportunity" };
  } catch (e) {
    return actionError(e, "Failed to convert lead.");
  }
}
