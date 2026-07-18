import { logger } from "@/lib/logger";
import { notificationRepository } from "@/features/notifications/repository/notification-repository";
import { preferenceRepository } from "@/features/notifications/repository/preference-repository";
import { MODULE_PERMISSION } from "@/features/notifications/lib/constants";
import { rolesWithPermission, moduleEnabled, emailEnabled } from "@/features/notifications/lib/recipients";
import { sendNotificationEmails } from "@/features/notifications/emails";
import type { EmitInput } from "@/features/notifications/types";
import type {
  NotificationFilterInput,
  BroadcastInput,
} from "@/features/notifications/validation/schemas";

type Contact = { id: string; email: string; name: string };

/** Shared fan-out: filter recipients by prefs, persist, then email opt-ins. */
async function deliver(input: EmitInput, candidates: Contact[]) {
  if (candidates.length === 0) return null;
  const prefMap = await preferenceRepository.mapForUsers(candidates.map((c) => c.id));

  const inApp = candidates.filter((c) => moduleEnabled(prefMap.get(c.id), input.module));
  if (inApp.length === 0) return null;

  const notification = await notificationRepository.createWithRecipients(
    input,
    inApp.map((c) => c.id)
  );

  const emailContacts = inApp.filter((c) => emailEnabled(prefMap.get(c.id), input.module));
  if (emailContacts.length > 0) {
    void sendNotificationEmails(input, emailContacts).catch((error) =>
      logger.error("Notification email dispatch failed", { error: String(error) })
    );
  }

  return notification;
}

export const notificationService = {
  /**
   * Emit an event to every user authorized for the module (RBAC-scoped),
   * excluding the actor. Self-contained and non-throwing so callers can
   * fire-and-forget after their own transaction commits.
   */
  async emit(input: EmitInput) {
    try {
      const roles = rolesWithPermission(MODULE_PERMISSION[input.module]);
      if (roles.length === 0) return null;
      const candidates = await notificationRepository.listActiveRecipientsByRoles(
        roles,
        input.actorId ?? undefined
      );
      return await deliver(input, candidates);
    } catch (error) {
      logger.error("Notification emit failed", { module: input.module, error: String(error) });
      return null;
    }
  },

  /** Emit to a specific set of users (e.g. "assigned to you"), pref-respecting. */
  async emitToUsers(userIds: (string | null | undefined)[], input: EmitInput) {
    try {
      const targets = userIds.filter((id): id is string => !!id && id !== input.actorId);
      if (targets.length === 0) return null;
      const candidates = await notificationRepository.listUserContacts(targets);
      return await deliver(input, candidates);
    } catch (error) {
      logger.error("Notification emitToUsers failed", { module: input.module, error: String(error) });
      return null;
    }
  },

  /** Admin broadcast (system notice / maintenance / alert) to all dashboard users. */
  broadcast(input: BroadcastInput, actorId: string) {
    return notificationService.emit({
      module: "SYSTEM",
      type: input.type,
      priority: input.priority,
      title: input.title,
      body: input.body,
      url: "/admin/notifications",
      actorId,
    });
  },

  /* ------------------------------- Reads ------------------------------- */

  listForUser(userId: string, filter: NotificationFilterInput) {
    return notificationRepository.listForUser(userId, filter);
  },
  recentForUser(userId: string, take?: number) {
    return notificationRepository.recentForUser(userId, take);
  },
  unreadCount(userId: string) {
    return notificationRepository.unreadCount(userId);
  },

  /* ----------------------------- Mutations ----------------------------- */

  markRead(id: string, userId: string) {
    return notificationRepository.setRead(id, userId, true);
  },
  markUnread(id: string, userId: string) {
    return notificationRepository.setRead(id, userId, false);
  },
  markAllRead(userId: string) {
    return notificationRepository.markAllRead(userId);
  },
  archive(id: string, userId: string) {
    return notificationRepository.setArchived(id, userId, true);
  },
  unarchive(id: string, userId: string) {
    return notificationRepository.setArchived(id, userId, false);
  },
  remove(id: string, userId: string) {
    return notificationRepository.softDelete(id, userId);
  },
};
