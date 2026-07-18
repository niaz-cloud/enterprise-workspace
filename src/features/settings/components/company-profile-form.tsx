"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateCompanyProfileAction } from "@/features/settings/actions/settings-actions";
import { TextAreaField, TagListField, StatsField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView, CompanyStat } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

/** Coerce the stored companyStats JSON into a typed array. */
function parseStats(json: unknown): CompanyStat[] {
  if (!Array.isArray(json)) return [];
  return json
    .filter((x): x is { label: unknown; value: unknown } => !!x && typeof x === "object")
    .map((x) => ({ label: String(x.label ?? ""), value: String(x.value ?? "") }))
    .filter((x) => x.label || x.value);
}

export function CompanyProfileForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      about: s(settings.about),
      mission: s(settings.mission),
      vision: s(settings.vision),
      coreValues: settings.coreValues ?? [],
      companyStats: parseStats(settings.companyStats),
    },
    updateCompanyProfileAction
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextAreaField label="About the company" value={values.about} onChange={(v) => setField("about", v)} error={fieldErrors.about} rows={5} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextAreaField label="Mission" value={values.mission} onChange={(v) => setField("mission", v)} error={fieldErrors.mission} rows={3} />
        <TextAreaField label="Vision" value={values.vision} onChange={(v) => setField("vision", v)} error={fieldErrors.vision} rows={3} />
      </div>
      <TagListField label="Core values" values={values.coreValues} onChange={(v) => setField("coreValues", v)} hint="Add a value and press Enter" />
      <StatsField label="Company statistics" values={values.companyStats} onChange={(v) => setField("companyStats", v)} />
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
