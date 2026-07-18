"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateSocialAction } from "@/features/settings/actions/settings-actions";
import { TextField, SubmitBar } from "@/features/settings/components/settings-fields";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

export function SocialForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit, fieldErrors } = useSettingsForm(
    {
      linkedin: s(settings.linkedin),
      twitter: s(settings.twitter),
      facebook: s(settings.facebook),
      instagram: s(settings.instagram),
      github: s(settings.github),
      youtube: s(settings.youtube),
      behance: s(settings.behance),
    },
    updateSocialAction
  );

  const field = (key: keyof typeof values, label: string) => (
    <TextField label={label} value={values[key]} onChange={(v) => setField(key, v)} error={fieldErrors[key]} placeholder="https://…" />
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("linkedin", "LinkedIn")}
        {field("twitter", "X (Twitter)")}
        {field("facebook", "Facebook")}
        {field("instagram", "Instagram")}
        {field("github", "GitHub")}
        {field("youtube", "YouTube")}
        {field("behance", "Behance")}
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
