import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { AdminShell } from "@/components/admin/admin-shell";
import { UnauthorizedScreen } from "@/components/admin/unauthorized-screen";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // proxy.ts already blocks unauthenticated users at the edge; this is the
  // defense-in-depth check plus the source of the user object for the shell.
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  if (!hasPermission(user.role, PERMISSIONS.ACCESS_DASHBOARD)) {
    // Client-role users belong in the client portal, not the admin panel.
    if (hasPermission(user.role, PERMISSIONS.CLIENT_PORTAL)) redirect("/portal");
    return <UnauthorizedScreen email={user.email} role={user.role} />;
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
