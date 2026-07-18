import { PERMISSIONS, type Permission } from "@/lib/permissions";
import type { NotificationModule, NotificationPreferenceView } from "@/features/notifications/types";

/** All notification modules in display order. */
export const NOTIFICATION_MODULES = [
  "CRM",
  "ATS",
  "CMS",
  "BLOG",
  "MEDIA",
  "AUTH",
  "SYSTEM",
] as const;

/** Module → the RBAC permission a user must hold to receive its notifications. */
export const MODULE_PERMISSION: Record<NotificationModule, Permission> = {
  CRM: PERMISSIONS.MANAGE_LEADS,
  ATS: PERMISSIONS.MANAGE_CAREERS,
  CMS: PERMISSIONS.MANAGE_CMS,
  BLOG: PERMISSIONS.MANAGE_BLOG,
  MEDIA: PERMISSIONS.MEDIA_VIEW,
  AUTH: PERMISSIONS.MANAGE_USERS,
  SYSTEM: PERMISSIONS.ACCESS_DASHBOARD,
};

/** Module → which preference toggle governs it (AUTH rolls up into "system"). */
export const MODULE_PREF_KEY: Record<NotificationModule, keyof NotificationPreferenceView> = {
  CRM: "crm",
  ATS: "ats",
  CMS: "cms",
  BLOG: "blog",
  MEDIA: "media",
  AUTH: "system",
  SYSTEM: "system",
};

export const MODULE_LABEL: Record<NotificationModule, string> = {
  CRM: "CRM",
  ATS: "Recruitment",
  CMS: "CMS",
  BLOG: "Knowledge Center",
  MEDIA: "Media",
  AUTH: "Security",
  SYSTEM: "System",
};

/** Defaults used when a user has no preference row yet (all on except channels). */
export const DEFAULT_PREFERENCES: NotificationPreferenceView = {
  crm: true,
  ats: true,
  cms: true,
  blog: true,
  media: true,
  system: true,
  email: false,
  push: false,
};
