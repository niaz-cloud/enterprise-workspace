import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { settingsService } from "@/features/settings/services/settings-service";
import { MaintenanceScreen } from "@/features/settings/components/maintenance-screen";

/** Gates a subtree behind maintenance mode; admins pass through, everyone else sees the screen. */
export async function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const platform = await settingsService.get();
  if (platform.maintenanceMode) {
    const user = await getCurrentUser();
    const isAdmin = user ? hasPermission(user.role, PERMISSIONS.ACCESS_DASHBOARD) : false;
    if (!isAdmin) return <MaintenanceScreen companyName={platform.companyName} />;
  }
  return <>{children}</>;
}
