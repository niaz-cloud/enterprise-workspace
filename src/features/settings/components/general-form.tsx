"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateGeneralAction } from "@/features/settings/actions/settings-actions";
import { TextField, TextAreaField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

export function GeneralForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      companyName: settings.companyName,
      legalName: settings.legalName,
      tagline: settings.tagline,
      description: settings.description,
      email: settings.email,
      phone: settings.phone,
      address: settings.address,
      websiteUrl: s(settings.websiteUrl),
      businessHours: s(settings.businessHours),
      footerTagline: s(settings.footerTagline),
      copyright: s(settings.copyright),
    },
    updateGeneralAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Company name" value={values.companyName} onChange={(v) => setField("companyName", v)} error={fieldErrors.companyName} />
        <TextField label="Legal name" value={values.legalName} onChange={(v) => setField("legalName", v)} error={fieldErrors.legalName} />
      </div>
      <TextField label="Tagline" value={values.tagline} onChange={(v) => setField("tagline", v)} error={fieldErrors.tagline} />
      <TextAreaField label="Description" value={values.description} onChange={(v) => setField("description", v)} error={fieldErrors.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Support email" type="email" value={values.email} onChange={(v) => setField("email", v)} error={fieldErrors.email} />
        <TextField label="Contact number" value={values.phone} onChange={(v) => setField("phone", v)} error={fieldErrors.phone} />
        <TextField label="Website URL" value={values.websiteUrl} onChange={(v) => setField("websiteUrl", v)} error={fieldErrors.websiteUrl} placeholder="https://…" />
        <TextField label="Business hours" value={values.businessHours} onChange={(v) => setField("businessHours", v)} hint="e.g. Mon–Fri, 9am–6pm" />
      </div>
      <TextField label="Business address" value={values.address} onChange={(v) => setField("address", v)} error={fieldErrors.address} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Footer tagline" value={values.footerTagline} onChange={(v) => setField("footerTagline", v)} />
        <TextField label="Copyright" value={values.copyright} onChange={(v) => setField("copyright", v)} />
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
