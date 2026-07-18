import { z } from "zod";

export const NOTIFICATION_TYPES = ["SUCCESS", "WARNING", "ERROR", "INFO"] as const;
export const NOTIFICATION_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const NOTIFICATION_MODULE_VALUES = [
  "CRM",
  "ATS",
  "CMS",
  "BLOG",
  "MEDIA",
  "AUTH",
  "SYSTEM",
] as const;

/** Query for the current user's notification list. */
export const notificationFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(50).optional(),
  module: z.enum(NOTIFICATION_MODULE_VALUES).optional(),
  status: z.enum(["all", "unread", "archived"]).optional(),
  search: z.string().trim().max(200).optional(),
  sort: z.enum(["newest", "oldest"]).optional(),
});
export type NotificationFilterInput = z.infer<typeof notificationFilterSchema>;

/** Operate on a single per-user recipient row. */
export const recipientIdSchema = z.object({
  id: z.string().trim().min(1).max(60),
});

/** Update the signed-in user's notification preferences. */
export const preferencesSchema = z.object({
  crm: z.coerce.boolean(),
  ats: z.coerce.boolean(),
  cms: z.coerce.boolean(),
  blog: z.coerce.boolean(),
  media: z.coerce.boolean(),
  system: z.coerce.boolean(),
  email: z.coerce.boolean(),
  push: z.coerce.boolean(),
});
export type PreferencesInput = z.infer<typeof preferencesSchema>;

/** Admin broadcast (system notice / maintenance / alert). */
export const broadcastSchema = z.object({
  title: z.string().trim().min(3, "A title is required").max(160),
  body: z.string().trim().min(3, "A message is required").max(2000),
  type: z.enum(NOTIFICATION_TYPES).default("INFO"),
  priority: z.enum(NOTIFICATION_PRIORITIES).default("MEDIUM"),
});
export type BroadcastInput = z.infer<typeof broadcastSchema>;

/** Cross-module activity timeline filters. */
export const activityFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
  module: z.enum(NOTIFICATION_MODULE_VALUES).optional(),
  userId: z.string().trim().max(60).optional(),
  action: z.string().trim().max(80).optional(),
  dateFrom: z.string().trim().max(40).optional(),
  dateTo: z.string().trim().max(40).optional(),
});
export type ActivityFilterInput = z.infer<typeof activityFilterSchema>;
