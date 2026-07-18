import { auth } from "@/auth";
import { hasPermission, type Permission } from "@/lib/permissions";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: string;
};

/** Returns the current session user, or null if not authenticated. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  return session.user as SessionUser;
}

/**
 * Server-side authorization check for a given permission. Route protection
 * (are you logged in at all) is handled by proxy.ts at the edge; this adds the
 * fine-grained role/permission layer inside Server Components.
 */
export async function checkPermission(permission: Permission): Promise<{
  user: SessionUser | null;
  authorized: boolean;
}> {
  const user = await getCurrentUser();
  if (!user) return { user: null, authorized: false };
  return { user, authorized: hasPermission(user.role, permission) };
}
