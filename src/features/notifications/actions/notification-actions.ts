"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { notificationService } from "@/features/notifications/services/notification-service";
import { preferenceService } from "@/features/notifications/services/preference-service";
import {
  recipientIdSchema,
  preferencesSchema,
  broadcastSchema,
} from "@/features/notifications/validation/schemas";

export type ActionResult = { ok: true } | { ok: false; error: string };

function fail(error: unknown, fallback: string): ActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw ApiError.unauthorized("You must be signed in.");
  return user;
}

function revalidate() {
  revalidatePath("/admin/notifications");
}

export async function markReadAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { id } = recipientIdSchema.parse(input);
    await notificationService.markRead(id, user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to mark as read.");
  }
}

export async function markUnreadAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { id } = recipientIdSchema.parse(input);
    await notificationService.markUnread(id, user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to mark as unread.");
  }
}

export async function markAllReadAction(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await notificationService.markAllRead(user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to mark all as read.");
  }
}

export async function archiveNotificationAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { id } = recipientIdSchema.parse(input);
    await notificationService.archive(id, user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to archive.");
  }
}

export async function deleteNotificationAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const { id } = recipientIdSchema.parse(input);
    await notificationService.remove(id, user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to delete.");
  }
}

export async function updatePreferencesAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = preferencesSchema.parse(input);
    await preferenceService.update(user.id, parsed);
    revalidatePath("/admin/notifications/preferences");
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to save preferences.");
  }
}

export async function broadcastAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!hasPermission(user.role, PERMISSIONS.MANAGE_USERS)) {
      throw ApiError.forbidden("Only administrators can broadcast system notices.");
    }
    const parsed = broadcastSchema.parse(input);
    await notificationService.broadcast(parsed, user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return fail(error, "Failed to send broadcast.");
  }
}
