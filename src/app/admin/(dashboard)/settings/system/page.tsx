import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { APP_VERSION, runtimeEnv } from "@/lib/app-info";
import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SystemForm } from "@/features/settings/components/system-form";
import { CacheClearButton } from "@/features/settings/components/cache-clear-button";

export default async function SystemSettingsPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_USERS);
  if (!authorized) redirect("/admin/settings");

  const settings = await settingsService.get();

  const info = [
    { label: "Version", value: APP_VERSION },
    { label: "Environment", value: runtimeEnv() },
    { label: "Node", value: process.version },
    { label: "Maintenance mode", value: settings.maintenanceMode ? "On" : "Off" },
  ];

  return (
    <div className="space-y-6">
      <SettingsSection title="System" description="Operational toggles for the platform.">
        <SystemForm settings={settings} />
      </SettingsSection>

      <SettingsSection title="Maintenance" description="Clear cached configuration after external changes." action={<CacheClearButton />}>
        <p className="text-sm text-muted-foreground">
          Settings are cached in memory for performance. Clearing the cache forces the next request to reload them from the
          database.
        </p>
      </SettingsSection>

      <SettingsSection title="System information">
        <dl className="divide-y divide-border">
          {info.map((i) => (
            <div key={i.label} className="flex items-center justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">{i.label}</dt>
              <dd className="font-medium text-foreground">{i.value}</dd>
            </div>
          ))}
        </dl>
      </SettingsSection>
    </div>
  );
}
