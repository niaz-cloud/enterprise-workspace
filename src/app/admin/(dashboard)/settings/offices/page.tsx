import { settingsService } from "@/features/settings/services/settings-service";
import { SettingsSection } from "@/features/settings/components/settings-section";
import { OfficeManager } from "@/features/settings/components/office-manager";

export default async function OfficesPage() {
  const offices = await settingsService.listOffices();
  return (
    <SettingsSection title="Office locations" description="Manage the offices shown on your public contact page.">
      <OfficeManager offices={offices} />
    </SettingsSection>
  );
}
