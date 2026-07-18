import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import { PERMISSIONS, type Permission } from "@/lib/permissions";

export type PmGuard = { ok: true; user: SessionUser } | { ok: false; error: string };

export async function requirePm(permission: Permission = PERMISSIONS.MANAGE_PROJECTS): Promise<PmGuard> {
  const { user, authorized } = await checkPermission(permission);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: "You don't have permission to do this." };
  return { ok: true, user };
}
