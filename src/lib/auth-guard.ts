import { cache } from "react";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { hasPermission, type Permission } from "@/lib/permissions";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: string;
};

/**
 * Returns the current database-backed user for the authenticated session.
 * JWTs identify the user, while mutable profile and role fields come from the
 * database so admin UI never displays stale names after an account update.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  if (!session?.user?.id) return null;

  return db.user.findUnique({
    where: { id: session.user.id, isActive: true },
    select: { id: true, name: true, email: true, role: true },
  });
});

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
