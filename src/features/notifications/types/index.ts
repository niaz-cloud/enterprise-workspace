import type {
  NotificationType,
  NotificationPriority,
  NotificationModule,
} from "@/generated/prisma/client";

export type { NotificationType, NotificationPriority, NotificationModule };

/** A notification as seen by one recipient (recipient row joined with content). */
export type NotificationListItem = {
  id: string; // NotificationRecipient.id (per-user row)
  notificationId: string;
  type: NotificationType;
  priority: NotificationPriority;
  module: NotificationModule;
  title: string;
  body: string;
  url: string | null;
  entityType: string | null;
  entityId: string | null;
  metadata: unknown;
  actorName: string | null;
  isRead: boolean;
  isArchived: boolean;
  createdAt: Date;
};

/** Payload accepted by the notification engine when emitting an event. */
export type EmitInput = {
  module: NotificationModule;
  type?: NotificationType;
  priority?: NotificationPriority;
  title: string;
  body: string;
  url?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  /** Actor who triggered the event; excluded from recipients. */
  actorId?: string | null;
};

export type NotificationPreferenceView = {
  crm: boolean;
  ats: boolean;
  cms: boolean;
  blog: boolean;
  media: boolean;
  system: boolean;
  email: boolean;
  push: boolean;
};

/** A single entry in the cross-module activity timeline (from ActivityLog). */
export type ActivityItem = {
  id: string;
  entity: string;
  entityId: string;
  action: string;
  module: NotificationModule | "OTHER";
  label: string; // human-readable "created a lead"
  actorName: string | null;
  metadata: unknown;
  createdAt: Date;
};
