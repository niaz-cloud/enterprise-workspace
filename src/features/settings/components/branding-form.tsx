"use client";

import { useSettingsForm } from "@/features/settings/hooks/use-settings-form";
import { updateBrandingAction } from "@/features/settings/actions/settings-actions";
import { SubmitBar } from "@/features/settings/components/settings-fields";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import type { SettingsView } from "@/features/settings/types";

const s = (v: string | null) => v ?? "";

type BrandingKey = "logoUrl" | "darkLogoUrl" | "faviconUrl" | "appleTouchIconUrl" | "ogImageUrl" | "loginLogoUrl";

const ITEMS: { key: BrandingKey; label: string }[] = [
  { key: "logoUrl", label: "Company logo" },
  { key: "darkLogoUrl", label: "Dark logo" },
  { key: "faviconUrl", label: "Favicon" },
  { key: "appleTouchIconUrl", label: "Apple touch icon" },
  { key: "ogImageUrl", label: "Default Open Graph image" },
  { key: "loginLogoUrl", label: "Login screen logo" },
];

export function BrandingForm({ settings }: { settings: SettingsView }) {
  const { values, setField, dirty, pending, submit } = useSettingsForm(
    {
      logoUrl: s(settings.logoUrl),
      darkLogoUrl: s(settings.darkLogoUrl),
      faviconUrl: s(settings.faviconUrl),
      appleTouchIconUrl: s(settings.appleTouchIconUrl),
      ogImageUrl: s(settings.ogImageUrl),
      loginLogoUrl: s(settings.loginLogoUrl),
    },
    updateBrandingAction
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Pick assets from the Media Library. Selections show a live preview and are recorded as “in use”.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {ITEMS.map((it) => (
          <div key={it.key} className="rounded-lg border border-border p-4">
            <MediaImageInput
              label={it.label}
              value={values[it.key]}
              onChange={(url) => setField(it.key, url)}
              usage={{ entityType: "CompanySetting", entityId: "singleton", field: it.key }}
            />
          </div>
        ))}
      </div>
      <SubmitBar dirty={dirty} pending={pending} />
    </form>
  );
}
