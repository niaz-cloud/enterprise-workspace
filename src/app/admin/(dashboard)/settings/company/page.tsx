import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { CompanyProfileForm } from "@/features/settings/components/company-profile-form";

export default async function CompanyProfilePage() {
  const settings = await settingsService.get();
  return (
    <SettingsSection title="Company profile" description="About, mission, vision, core values, and headline statistics.">
      <CompanyProfileForm settings={settings} />
    </SettingsSection>
  );
}
