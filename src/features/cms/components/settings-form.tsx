"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle, Check, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CompanySettingsModel } from "@/features/cms/types";
import { updateSettingsAction } from "@/features/cms/actions/settings-actions";

type FormState = Record<string, string>;

function toForm(s: CompanySettingsModel): FormState {
  return {
    companyName: s.companyName,
    legalName: s.legalName,
    tagline: s.tagline,
    description: s.description,
    email: s.email,
    phone: s.phone,
    address: s.address,
    linkedin: s.linkedin ?? "",
    twitter: s.twitter ?? "",
    github: s.github ?? "",
    facebook: s.facebook ?? "",
    instagram: s.instagram ?? "",
    behance: s.behance ?? "",
    gaId: s.gaId ?? "",
    gtmId: s.gtmId ?? "",
    footerTagline: s.footerTagline ?? "",
    copyright: s.copyright ?? "",
  };
}

export function SettingsForm({ settings }: { settings: CompanySettingsModel }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(toForm(settings));
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function field(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function save() {
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      const result = await updateSettingsAction(form);
      if (result.ok) {
        setSaved(true);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to save.");
        if ("fieldErrors" in result && result.fieldErrors) setFieldErrors(result.fieldErrors);
      }
    });
  }

  const text = (key: string, label: string, opts?: { placeholder?: string; area?: boolean }) => (
    <div className="space-y-1.5">
      <Label htmlFor={`s-${key}`}>{label}</Label>
      {opts?.area ? (
        <Textarea id={`s-${key}`} rows={3} value={form[key]} onChange={(e) => field(key, e.target.value)} />
      ) : (
        <Input id={`s-${key}`} value={form[key]} placeholder={opts?.placeholder} onChange={(e) => field(key, e.target.value)} />
      )}
      {fieldErrors[key]?.[0] && <p className="text-xs text-destructive">{fieldErrors[key]![0]}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">Company</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {text("companyName", "Company name")}
          {text("legalName", "Legal name")}
          {text("tagline", "Tagline")}
          {text("email", "Contact email")}
          {text("phone", "Phone")}
          {text("address", "Address")}
        </div>
        <div className="mt-4">{text("description", "Description", { area: true })}</div>
        <div className="mt-4">{text("footerTagline", "Footer tagline", { area: true })}</div>
        <div className="mt-4">{text("copyright", "Copyright line", { placeholder: "© 2026 Nexora Technologies Ltd." })}</div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">Social links</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {text("linkedin", "LinkedIn")}
          {text("twitter", "Twitter / X")}
          {text("github", "GitHub")}
          {text("facebook", "Facebook")}
          {text("instagram", "Instagram")}
          {text("behance", "Behance")}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-semibold text-foreground">Analytics</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {text("gaId", "Google Analytics ID", { placeholder: "G-XXXXXXX" })}
          {text("gtmId", "Google Tag Manager ID", { placeholder: "GTM-XXXXXX" })}
        </div>
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-sm text-destructive">
          <AlertCircle className="size-4" />
          {error}
        </p>
      )}

      <div className="flex items-center gap-2">
        <Button onClick={save} disabled={isPending}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save settings
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
