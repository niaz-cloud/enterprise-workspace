"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateSystemAction } from "@/features/settings/actions/settings-actions";
import { ToggleRow, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

export function SystemForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit } = useSettingsForm(
    {
      maintenanceMode: settings.maintenanceMode,
      publicRegistration: settings.publicRegistration,
      debugMode: settings.debugMode,
    },
    updateSystemAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="divide-y divide-border rounded-lg border border-border px-4">
        <ToggleRow
          label="Maintenance mode"
          description="Show a maintenance notice to public visitors (admins keep access)."
          checked={values.maintenanceMode}
          onChange={(v) => setField("maintenanceMode", v)}
        />
        <ToggleRow
          label="Public registration"
          description="Allow new accounts to self-register (when a registration flow exists)."
          checked={values.publicRegistration}
          onChange={(v) => setField("publicRegistration", v)}
        />
        <ToggleRow
          label="Debug mode"
          description="Verbose diagnostics for administrators."
          checked={values.debugMode}
          onChange={(v) => setField("debugMode", v)}
        />
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
