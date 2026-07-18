import { redirect } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { IntegrationsForm } from "@/features/settings/components/integrations-form";

export default async function IntegrationsSettingsPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_USERS);
  if (!authorized) redirect("/admin/settings");

  const settings = await settingsService.get();

  const secrets = [
    { label: "Resend API key", configured: !!process.env.RESEND_API_KEY },
    { label: "Cloudinary API key", configured: !!process.env.CLOUDINARY_API_KEY },
    { label: "Cloudinary API secret", configured: !!process.env.CLOUDINARY_API_SECRET },
  ];

  return (
    <div className="space-y-6">
      <SettingsSection title="Integrations" description="Public keys for analytics and third-party services.">
        <IntegrationsForm settings={settings} />
      </SettingsSection>

      <SettingsSection title="Secret status" description="Secrets are configured via environment variables and never stored in the database.">
        <ul className="divide-y divide-border">
          {secrets.map((s) => (
            <li key={s.label} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-foreground">{s.label}</span>
              <span className={`inline-flex items-center gap-1 text-xs ${s.configured ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
                {s.configured ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
                {s.configured ? "Configured" : "Not set"}
              </span>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  );
}
