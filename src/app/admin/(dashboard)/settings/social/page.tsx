import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { SocialForm } from "@/features/settings/components/social-form";

export default async function SocialPage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="Social media" description="Public profile links shown in the footer and contact pages.">
      <SocialForm settings={settings} />
    </SettingsSection>
  );
}
