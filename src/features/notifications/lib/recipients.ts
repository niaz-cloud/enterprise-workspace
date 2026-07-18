import { ROLE_PERMISSIONS, hasPermission, type Permission } from "@/lib/permissions";
import type { Role } from "@/generated/prisma/client";
import {
  MODULE_PREF_KEY,
  DEFAULT_PREFERENCES,
} from "@/features/notifications/lib/constants";
import type {
  NotificationModule,
  NotificationPreferenceView,
} from "@/features/notifications/types";

/** Roles that hold a given permission (derived from the central RBAC matrix). */
export function rolesWithPermission(permission: Permission): Role[] {
  return (Object.keys(ROLE_PERMISSIONS) as Role[]).filter((role) => hasPermission(role, permission));
}

/** Whether a user's preferences allow in-app delivery for a module. */
export function moduleEnabled(
  pref: NotificationPreferenceView | null | undefined,
  module: NotificationModule
): boolean {
  const key = MODULE_PREF_KEY[module];
  return (pref ?? DEFAULT_PREFERENCES)[key];
}

/** Whether a user's preferences allow email delivery for a module. */
export function emailEnabled(
  pref: NotificationPreferenceView | null | undefined,
  module: NotificationModule
): boolean {
  const p = pref ?? DEFAULT_PREFERENCES;
  return p.email && moduleEnabled(p, module);
}
