import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { BrandingForm } from "@/features/settings/components/branding-form";

export default async function BrandingPage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="Branding" description="Logos, favicon, and default Open Graph image from the Media Library.">
      <BrandingForm settings={settings} />
    </SettingsSection>
  );
}
