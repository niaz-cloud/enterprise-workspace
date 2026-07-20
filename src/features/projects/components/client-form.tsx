"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import { createClientAction, updateClientAction } from "@/features/projects/actions/client-actions";
import { CLIENT_STATUS_LABEL } from "@/features/projects/lib/constants";
import type { Client } from "@/features/projects/types";

const s = (v: string | null | undefined) => v ?? "";
const STATUSES = ["PROSPECT", "ACTIVE", "INACTIVE", "ARCHIVED"] as const;

export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [form, setForm] = useState({
    companyName: s(client?.companyName),
    industry: s(client?.industry),
    contactPerson: s(client?.contactPerson),
    email: s(client?.email),
    phone: s(client?.phone),
    website: s(client?.website),
    country: s(client?.country),
    address: s(client?.address),
    logoUrl: s(client?.logoUrl),
    notes: s(client?.notes),
    status: (client?.status ?? "PROSPECT") as (typeof STATUSES)[number],
    shortDescription: s(client?.shortDescription),
    displayOrder: client?.displayOrder ?? 0,
    showOnHomepage: client?.showOnHomepage ?? false,
    published: client?.published ?? true,
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = client ? await updateClientAction(client.id, form) : await createClientAction(form);
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        router.push("/admin/clients");
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  const field = (key: keyof typeof form, label: string, type = "text") => (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={form[key] as string} onChange={(e) => set(key, e.target.value as never)} />
      {errors[key]?.length ? <p className="text-xs text-destructive">{errors[key]![0]}</p> : null}
    </div>
  );

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("companyName", "Company name")}
        {field("industry", "Industry")}
        {field("contactPerson", "Contact person")}
        {field("email", "Email", "email")}
        {field("phone", "Phone")}
        {field("website", "Website")}
        {field("country", "Country")}
        <div className="space-y-1.5">
          <Label>Status</Label>
          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value as typeof form.status)}
            className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          >
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {CLIENT_STATUS_LABEL[st]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {field("address", "Address")}
      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label>Company logo</Label>
        <MediaImageInput
          value={form.logoUrl}
          onChange={(url) => set("logoUrl", url)}
          usage={client ? { entityType: "Client", entityId: client.id, field: "logo" } : undefined}
          label="Logo"
        />
      </div>

      {/* Public homepage "Trusted by" showcase */}
      <fieldset className="space-y-4 rounded-xl border border-border bg-card/50 p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">Homepage showcase</legend>
        <p className="-mt-1 text-xs text-muted-foreground">
          Control whether this client appears in the public &ldquo;Trusted by&rdquo; section on the homepage.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <Checkbox checked={form.showOnHomepage} onCheckedChange={(v) => set("showOnHomepage", v === true)} />
            Show on homepage
          </label>
          <label className="flex items-center gap-2.5 text-sm text-foreground">
            <Checkbox checked={form.published} onCheckedChange={(v) => set("published", v === true)} />
            Published (publicly visible)
          </label>
          <div className="space-y-1.5">
            <Label>Display order</Label>
            <Input type="number" min={0} value={form.displayOrder} onChange={(e) => set("displayOrder", Number(e.target.value))} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Short description</Label>
          <Textarea
            value={form.shortDescription}
            onChange={(e) => set("shortDescription", e.target.value)}
            rows={2}
            placeholder="One line shown with the logo (optional)."
          />
        </div>
      </fieldset>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {client ? "Save client" : "Create client"}
        </Button>
      </div>
    </form>
  );
}
