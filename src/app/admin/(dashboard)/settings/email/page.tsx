import { CheckCircle2, Mail } from "lucide-react";

import { isEmailConfigured } from "@/lib/email/client";
import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { EmailForm } from "@/features/settings/components/email-form";
import { TestEmailBox } from "@/features/settings/components/test-email-box";

const TEMPLATES = [
  "Contact confirmation",
  "New lead notification",
  "Job application confirmation",
  "Interview invitation",
  "Offer / rejection",
  "Notification email",
];

export default async function EmailSettingsPage() {
  const settings = await settingsService.get();
  const configured = isEmailConfigured();

  return (
    <div className="space-y-6">
      <SettingsSection
        title="Email"
        description="Sender identity used for all transactional email."
        action={
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              configured ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
            }`}
          >
            {configured ? <CheckCircle2 className="size-3" /> : <Mail className="size-3" />}
            {configured ? "Resend configured" : "Not configured"}
          </span>
        }
      >
        <EmailForm settings={settings} />
        <div className="mt-6">
          <TestEmailBox defaultTo={settings.email} />
        </div>
      </SettingsSection>

      <SettingsSection title="Email templates" description="Transactional templates are managed in code and sent via the existing email service.">
        <ul className="divide-y divide-border">
          {TEMPLATES.map((t) => (
            <li key={t} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-foreground">{t}</span>
              <span className="text-xs text-muted-foreground">Code-managed</span>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  );
}
