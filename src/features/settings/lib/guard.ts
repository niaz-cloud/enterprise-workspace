import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import { PERMISSIONS, type Permission } from "@/lib/permissions";

export type SettingsGuard = { ok: true; user: SessionUser } | { ok: false; error: string };

export async function requireSettings(
  permission: Permission = PERMISSIONS.MANAGE_SETTINGS
): Promise<SettingsGuard> {
  const { user, authorized } = await checkPermission(permission);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: "You don't have permission to change these settings." };
  return { ok: true, user };
}

/** Sensitive groups (security, system, integrations) require an administrator. */
export function requireAdmin() {
  return requireSettings(PERMISSIONS.MANAGE_USERS);
}
