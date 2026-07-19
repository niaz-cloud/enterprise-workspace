"use server";

import { revalidatePath } from "next/cache";

import { requireSales } from "@/features/sales/lib/guard";
import { PERMISSIONS } from "@/lib/permissions";
import { contractService } from "@/features/sales/services/contract-service";
import { contractSchema } from "@/features/sales/validation/schemas";
import { type ActionResult, actionError } from "@/features/sales/lib/action-result";

function revalidateContracts() {
  revalidatePath("/admin/sales", "layout");
  revalidatePath("/admin/sales/contracts", "layout");
}

export async function createContractAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_CONTRACTS);
  if (!guard.ok) return guard;
  const parsed = contractSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const c = await contractService.create(parsed.data, guard.user.id);
    revalidateContracts();
    return { ok: true, id: c.id, message: "Contract created" };
  } catch (e) {
    return actionError(e, "Failed to create contract.");
  }
}

export async function updateContractAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_CONTRACTS);
  if (!guard.ok) return guard;
  const parsed = contractSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await contractService.update(id, parsed.data, guard.user.id);
    revalidateContracts();
    return { ok: true, id, message: "Contract updated" };
  } catch (e) {
    return actionError(e, "Failed to update contract.");
  }
}

export async function deleteContractAction(id: string): Promise<ActionResult> {
  const guard = await requireSales(PERMISSIONS.MANAGE_CONTRACTS);
  if (!guard.ok) return guard;
  try {
    await contractService.delete(id, guard.user.id);
    revalidateContracts();
    return { ok: true, message: "Contract deleted" };
  } catch (e) {
    return actionError(e, "Failed to delete contract.");
  }
}
