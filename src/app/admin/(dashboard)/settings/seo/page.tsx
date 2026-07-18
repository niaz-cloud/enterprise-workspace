import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SettingsSeoForm } from "@/features/settings/components/settings-seo-form";

export default async function SeoSettingsPage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="SEO" description="Global defaults that feed the site’s metadata and verification tags.">
      <SettingsSeoForm settings={settings} />
    </SettingsSection>
  );
}
