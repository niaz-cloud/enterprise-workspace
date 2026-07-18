"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateIntegrationsAction } from "@/features/settings/actions/settings-actions";
import { TextField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

export function IntegrationsForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit } = useSettingsForm(
    {
      gaId: s(settings.gaId),
      gtmId: s(settings.gtmId),
      recaptchaSiteKey: s(settings.recaptchaSiteKey),
      cloudinaryCloudName: s(settings.cloudinaryCloudName),
    },
    updateIntegrationsAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Google Analytics ID" value={values.gaId} onChange={(v) => setField("gaId", v)} placeholder="G-XXXXXXX" />
        <TextField label="Google Tag Manager ID" value={values.gtmId} onChange={(v) => setField("gtmId", v)} placeholder="GTM-XXXXXX" />
        <TextField label="reCAPTCHA site key" value={values.recaptchaSiteKey} onChange={(v) => setField("recaptchaSiteKey", v)} hint="Public key only" />
        <TextField label="Cloudinary cloud name" value={values.cloudinaryCloudName} onChange={(v) => setField("cloudinaryCloudName", v)} />
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
