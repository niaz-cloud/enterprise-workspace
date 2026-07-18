import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { GeneralForm } from "@/features/settings/components/general-form";

export default async function GeneralSettingsPage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="General" description="Core company information used across the platform.">
      <GeneralForm settings={settings} />
    </SettingsSection>
  );
}
