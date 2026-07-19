"use server";

import { revalidatePath } from "next/cache";

import { requireSales } from "@/features/sales/lib/guard";
import { PERMISSIONS } from "@/lib/permissions";
import { salesActivityService } from "@/features/sales/services/sales-activity-service";
import { salesActivitySchema, meetingSchema } from "@/features/sales/validation/schemas";
import { type ActionResult, actionError } from "@/features/sales/lib/action-result";

function revalidateSales(opportunityId?: string | null) {
  revalidatePath("/admin/sales", "layout");
  revalidatePath("/admin/sales/activities", "layout");
  if (opportunityId) revalidatePath(`/admin/sales/opportunities/${opportunityId}`, "layout");
}

/* ------------------------------ Activities --------------------------- */
export async function createActivityAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  const parsed = salesActivitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const a = await salesActivityService.createActivity(parsed.data, guard.user.id);
    revalidateSales(parsed.data.opportunityId);
    return { ok: true, id: a.id, message: "Activity logged" };
  } catch (e) {
    return actionError(e, "Failed to log activity.");
  }
}

export async function updateActivityAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  const parsed = salesActivitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await salesActivityService.updateActivity(id, parsed.data, guard.user.id);
    revalidateSales(parsed.data.opportunityId);
    return { ok: true, id, message: "Activity updated" };
  } catch (e) {
    return actionError(e, "Failed to update activity.");
  }
}

export async function toggleActivityAction(id: string, completed: boolean): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  try {
    await salesActivityService.toggleComplete(id, completed, guard.user.id);
    revalidateSales();
    return { ok: true, message: completed ? "Marked complete" : "Reopened" };
  } catch (e) {
    return actionError(e, "Failed to update activity.");
  }
}

export async function deleteActivityAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  try {
    await salesActivityService.deleteActivity(id, guard.user.id);
    revalidateSales();
    return { ok: true, message: "Activity deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete activity.");
  }
}

/* ------------------------------- Meetings ---------------------------- */
export async function createMeetingAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  const parsed = meetingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const m = await salesActivityService.createMeeting(parsed.data, guard.user.id);
    revalidateSales(parsed.data.opportunityId);
    return { ok: true, id: m.id, message: "Meeting scheduled" };
  } catch (e) {
    return actionError(e, "Failed to schedule meeting.");
  }
}

export async function updateMeetingAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  const parsed = meetingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await salesActivityService.updateMeeting(id, parsed.data, guard.user.id);
    revalidateSales(parsed.data.opportunityId);
    return { ok: true, id, message: "Meeting updated" };
  } catch (e) {
    return actionError(e, "Failed to update meeting.");
  }
}

export async function deleteMeetingAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.VIEW_SALES);
  if (!guard.ok) return guard;
  try {
    await salesActivityService.deleteMeeting(id, guard.user.id);
    revalidateSales();
    return { ok: true, message: "Meeting deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete meeting.");
  }
}
