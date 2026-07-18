import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { LocalizationForm } from "@/features/settings/components/localization-form";

export default async function LocalizationPage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="Localization" description="Language, time zone, and formatting defaults.">
      <LocalizationForm settings={settings} />
    </SettingsSection>
  );
}
