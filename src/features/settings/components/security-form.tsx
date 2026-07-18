"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateSecurityAction } from "@/features/settings/actions/settings-actions";
import { NumberField, ToggleRow, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

export function SecurityForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      passwordMinLength: settings.passwordMinLength,
      passwordRequireComplexity: settings.passwordRequireComplexity,
      sessionTimeoutMinutes: settings.sessionTimeoutMinutes,
      maxLoginAttempts: settings.maxLoginAttempts,
      lockoutDurationMinutes: settings.lockoutDurationMinutes,
      twoFactorEnabled: settings.twoFactorEnabled,
    },
    updateSecurityAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label="Min password length" value={values.passwordMinLength} onChange={(v) => setField("passwordMinLength", v)} min={6} max={64} error={fieldErrors.passwordMinLength} />
        <NumberField label="Max login attempts" value={values.maxLoginAttempts} onChange={(v) => setField("maxLoginAttempts", v)} min={1} max={20} error={fieldErrors.maxLoginAttempts} />
        <NumberField label="Lockout (minutes)" value={values.lockoutDurationMinutes} onChange={(v) => setField("lockoutDurationMinutes", v)} min={1} max={1440} error={fieldErrors.lockoutDurationMinutes} />
        <NumberField label="Session timeout (minutes)" value={values.sessionTimeoutMinutes} onChange={(v) => setField("sessionTimeoutMinutes", v)} min={0} max={1440} hint="0 = provider default" />
      </div>
      <div className="divide-y divide-border rounded-lg border border-border px-4">
        <ToggleRow
          label="Require password complexity"
          description="Mixed case, numbers, and symbols"
          checked={values.passwordRequireComplexity}
          onChange={(v) => setField("passwordRequireComplexity", v)}
        />
        <ToggleRow
          label="Two-factor authentication"
          description="Prepared for a future TOTP rollout"
          checked={values.twoFactorEnabled}
          onChange={(v) => setField("twoFactorEnabled", v)}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        These policies are stored centrally; enforcement points can read them from the settings service.
      </p>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
