import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { settingsService } from "@/features/cms/services/settings-service";
import { getSiteData } from "@/features/cms/services/site-service";
import { SettingsForm } from "@/features/cms/components/settings-form";

export const metadata: Metadata = {
  title: "Global Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_SETTINGS);
  if (!authorized) redirect("/admin");

  const stored = await settingsService.getSettings();
  // Fall back to the site defaults so the form is always populated.
  const settings = stored ?? (await getSiteData()).settings;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
          Global settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Company information, social links, and analytics used across the public site.
        </p>
      </div>

      <SettingsForm settings={settings} />
    </div>
  );
}
