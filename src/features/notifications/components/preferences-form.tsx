"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { updatePreferencesAction } from "@/features/notifications/actions/notification-actions";
import type { NotificationPreferenceView } from "@/features/notifications/types";

type PrefKey = keyof NotificationPreferenceView;

const MODULE_ROWS: { key: PrefKey; label: string; desc: string }[] = [
  { key: "crm", label: "CRM", desc: "New leads, assignments, and status changes" },
  { key: "ats", label: "Recruitment", desc: "Applications, interviews, and candidate updates" },
  { key: "cms", label: "CMS", desc: "Page publishing and content updates" },
  { key: "blog", label: "Knowledge Center", desc: "Article publishing activity" },
  { key: "media", label: "Media", desc: "Asset uploads and deletions" },
  { key: "system", label: "System & Security", desc: "System notices and sign-in alerts" },
];

const CHANNEL_ROWS: { key: PrefKey; label: string; desc: string; disabled?: boolean }[] = [
  { key: "email", label: "Email notifications", desc: "Also receive important notifications by email" },
  { key: "push", label: "Push notifications", desc: "Coming soon", disabled: true },
];

function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-primary" : "bg-muted-foreground/30"
      )}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

export function PreferencesForm({ initial }: { initial: NotificationPreferenceView }) {
  const [prefs, setPrefs] = useState<NotificationPreferenceView>(initial);
  const [pending, start] = useTransition();
  const { toast } = useToast();

  function set(key: PrefKey, value: boolean) {
    setPrefs((p) => ({ ...p, [key]: value }));
  }

  function save() {
    start(async () => {
      const result = await updatePreferencesAction(prefs);
      if (result.ok) toast({ title: "Preferences saved", variant: "success" });
      else toast({ title: result.error, variant: "error" });
    });
  }

  function Row({ row }: { row: { key: PrefKey; label: string; desc: string; disabled?: boolean } }) {
    return (
      <div className="flex items-center justify-between gap-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{row.label}</p>
          <p className="text-xs text-muted-foreground">{row.desc}</p>
        </div>
        <Toggle label={row.label} checked={prefs[row.key]} disabled={row.disabled} onChange={(v) => set(row.key, v)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Modules</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Choose which modules can notify you.</p>
        <div className="mt-2 divide-y divide-border">
          {MODULE_ROWS.map((row) => (
            <Row key={row.key} row={row} />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Channels</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">How you’d like to be reached.</p>
        <div className="mt-2 divide-y divide-border">
          {CHANNEL_ROWS.map((row) => (
            <Row key={row.key} row={row} />
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <Button onClick={save} disabled={pending}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          Save preferences
        </Button>
      </div>
    </div>
  );
}
