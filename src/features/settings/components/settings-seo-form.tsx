"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateSeoAction } from "@/features/settings/actions/settings-actions";
import {
  TextField,
  TextAreaField,
  TagListField,
  SelectField,
  ToggleRow,
  SubmitBar,
} from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

export function SettingsSeoForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      seoDefaultTitle: s(settings.seoDefaultTitle),
      seoTitleTemplate: s(settings.seoTitleTemplate),
      seoDescription: s(settings.seoDescription),
      seoKeywords: settings.seoKeywords ?? [],
      seoCanonicalBase: s(settings.seoCanonicalBase),
      seoTwitterCard: settings.seoTwitterCard ?? "summary_large_image",
      seoRobotsIndex: settings.seoRobotsIndex,
      googleVerification: s(settings.googleVerification),
      bingVerification: s(settings.bingVerification),
    },
    updateSeoAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Default title" value={values.seoDefaultTitle} onChange={(v) => setField("seoDefaultTitle", v)} error={fieldErrors.seoDefaultTitle} />
        <TextField label="Title template" value={values.seoTitleTemplate} onChange={(v) => setField("seoTitleTemplate", v)} hint="Use %s for the page title, e.g. “%s | Nexora Tech”" />
      </div>
      <TextAreaField label="Meta description" value={values.seoDescription} onChange={(v) => setField("seoDescription", v)} error={fieldErrors.seoDescription} rows={3} />
      <TagListField label="Default keywords" values={values.seoKeywords} onChange={(v) => setField("seoKeywords", v)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Canonical base URL" value={values.seoCanonicalBase} onChange={(v) => setField("seoCanonicalBase", v)} placeholder="https://…" error={fieldErrors.seoCanonicalBase} />
        <SelectField
          label="Twitter card"
          value={values.seoTwitterCard}
          onChange={(v) => setField("seoTwitterCard", v as typeof values.seoTwitterCard)}
          options={[
            { value: "summary_large_image", label: "Summary large image" },
            { value: "summary", label: "Summary" },
          ]}
        />
        <TextField label="Google verification code" value={values.googleVerification} onChange={(v) => setField("googleVerification", v)} />
        <TextField label="Bing verification code" value={values.bingVerification} onChange={(v) => setField("bingVerification", v)} />
      </div>
      <div className="rounded-lg border border-border px-4">
        <ToggleRow
          label="Allow search indexing"
          description="When off, the site emits noindex/nofollow globally."
          checked={values.seoRobotsIndex}
          onChange={(v) => setField("seoRobotsIndex", v)}
        />
      </div>
      <p className="text-xs text-muted-foreground">The default Open Graph image is managed under Branding.</p>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
