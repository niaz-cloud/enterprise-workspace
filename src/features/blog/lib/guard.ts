import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import type { Permission } from "@/lib/permissions";

export type BlogGuard = { ok: true; user: SessionUser } | { ok: false; error: string };

export async function requireBlog(
  permission: Permission,
  denyMessage = "You don't have permission to manage the blog."
): Promise<BlogGuard> {
  const { user, authorized } = await checkPermission(permission);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: denyMessage };
  return { ok: true, user };
}
