"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateEmailAction } from "@/features/settings/actions/settings-actions";
import { TextField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

export function EmailForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      emailSenderName: s(settings.emailSenderName),
      emailSenderAddress: s(settings.emailSenderAddress),
      emailReplyTo: s(settings.emailReplyTo),
    },
    updateEmailAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Sender name" value={values.emailSenderName} onChange={(v) => setField("emailSenderName", v)} placeholder="Nexora Tech" />
        <TextField label="Sender email" type="email" value={values.emailSenderAddress} onChange={(v) => setField("emailSenderAddress", v)} error={fieldErrors.emailSenderAddress} placeholder="hello@nexoratech.com" />
        <TextField label="Reply-to address" type="email" value={values.emailReplyTo} onChange={(v) => setField("emailReplyTo", v)} error={fieldErrors.emailReplyTo} />
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
