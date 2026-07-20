"use server";

import { revalidatePath } from "next/cache";

import { PERMISSIONS } from "@/lib/permissions";
import { requirePm } from "@/features/projects/lib/guard";
import { clientService } from "@/features/projects/services/client-service";
import { clientSchema } from "@/features/projects/validation/schemas";
import { type ActionResult, actionError } from "@/features/projects/lib/action-result";

function revalidate() {
  revalidatePath("/admin/clients", "layout");
  // Client changes can affect the public homepage "Trusted by" showcase.
  revalidatePath("/", "layout");
}

export async function createClientAction(input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_CLIENTS);
  if (!guard.ok) return guard;
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const client = await clientService.create(parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id: client.id, message: "Client created" };
  } catch (e) {
    return actionError(e, "Failed to create client.");
  }
}

export async function updateClientAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_CLIENTS);
  if (!guard.ok) return guard;
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await clientService.update(id, parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id, message: "Client updated" };
  } catch (e) {
    return actionError(e, "Failed to update client.");
  }
}

export async function archiveClientAction(id: string, archived: boolean): Promise<ActionResult> {
  const guard = await requirePm(PERMISSIONS.MANAGE_CLIENTS);
  if (!guard.ok) return guard;
  try {
    await clientService.setArchived(id, archived, guard.user.id);
    revalidate();
    return { ok: true, message: archived ? "Client archived" : "Client restored" };
  } catch (e) {
    return actionError(e, "Failed to update client.");
  }
}
