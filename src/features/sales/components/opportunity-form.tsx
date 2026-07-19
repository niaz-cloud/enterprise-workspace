"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { createOpportunityAction, updateOpportunityAction } from "@/features/sales/actions/opportunity-actions";
import { PIPELINE_STAGES, PRIORITY_LABEL, STAGE_PROBABILITY } from "@/features/sales/lib/constants";
import type { Opportunity } from "@/features/sales/types";

const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const selectClass = "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export function OpportunityForm({ opportunity, owners }: { opportunity?: Opportunity; owners: { id: string; name: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [form, setForm] = useState({
    title: opportunity?.title ?? "",
    companyName: opportunity?.companyName ?? "",
    contactPerson: opportunity?.contactPerson ?? "",
    email: opportunity?.email ?? "",
    phone: opportunity?.phone ?? "",
    industry: opportunity?.industry ?? "",
    source: opportunity?.source ?? "",
    value: opportunity?.value != null ? String(opportunity.value) : "",
    currency: opportunity?.currency ?? "USD",
    probability: opportunity?.probability ?? 10,
    expectedCloseDate: dstr(opportunity?.expectedCloseDate),
    priority: (opportunity?.priority ?? "MEDIUM") as (typeof PRIORITIES)[number],
    stage: (opportunity?.stage ?? "NEW_LEAD") as (typeof PIPELINE_STAGES)[number]["stage"],
    notes: opportunity?.notes ?? "",
    lostReason: opportunity?.lostReason ?? "",
    ownerId: opportunity?.ownerId ?? "",
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = opportunity ? await updateOpportunityAction(opportunity.id, form) : await createOpportunityAction(form);
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        router.push(`/admin/sales/opportunities/${result.id ?? opportunity?.id ?? ""}`);
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  const err = (k: string) => (errors[k]?.length ? <p className="text-xs text-destructive">{errors[k]![0]}</p> : null);

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Deal title</Label>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Acme — Platform rebuild" />
          {err("title")}
        </div>
        <div className="space-y-1.5">
          <Label>Company</Label>
          <Input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} />
          {err("companyName")}
        </div>
        <div className="space-y-1.5">
          <Label>Contact person</Label>
          <Input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          {err("email")}
        </div>
        <div className="space-y-1.5">
          <Label>Phone</Label>
          <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Industry</Label>
          <Input value={form.industry} onChange={(e) => set("industry", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Source</Label>
          <Input value={form.source} onChange={(e) => set("source", e.target.value)} placeholder="Referral, Website…" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Deal value</Label>
          <Input type="number" min={0} value={form.value} onChange={(e) => set("value", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Currency</Label>
          <Input value={form.currency} onChange={(e) => set("currency", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Probability (%)</Label>
          <Input type="number" min={0} max={100} value={form.probability} onChange={(e) => set("probability", Number(e.target.value))} />
        </div>
        <div className="space-y-1.5">
          <Label>Stage</Label>
          <select
            value={form.stage}
            onChange={(e) => {
              const stage = e.target.value as typeof form.stage;
              set("stage", stage);
              set("probability", STAGE_PROBABILITY[stage]);
            }}
            className={selectClass}
          >
            {PIPELINE_STAGES.map((s) => <option key={s.stage} value={s.stage}>{s.label}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <select value={form.priority} onChange={(e) => set("priority", e.target.value as typeof form.priority)} className={selectClass}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Expected close</Label>
          <Input type="date" value={form.expectedCloseDate} onChange={(e) => set("expectedCloseDate", e.target.value)} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Owner</Label>
        <select value={form.ownerId} onChange={(e) => set("ownerId", e.target.value)} className={selectClass}>
          <option value="">Unassigned</option>
          {owners.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3} />
      </div>

      {form.stage === "LOST" && (
        <div className="space-y-1.5">
          <Label>Lost reason</Label>
          <Input value={form.lostReason} onChange={(e) => set("lostReason", e.target.value)} placeholder="Budget, timing, competitor…" />
        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Cancel</Button>
        <Button type="submit" disabled={pending || !form.title || !form.companyName}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {opportunity ? "Save deal" : "Create deal"}
        </Button>
      </div>
    </form>
  );
}
