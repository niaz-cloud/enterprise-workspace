import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SecurityForm } from "@/features/settings/components/security-form";

export default async function SecuritySettingsPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_USERS);
  if (!authorized) redirect("/admin/settings");

  const settings = await settingsService.get();
  return (
    <SettingsSection title="Security" description="Password policy, session, and account-lockout configuration.">
      <SecurityForm settings={settings} />
    </SettingsSection>
  );
}
