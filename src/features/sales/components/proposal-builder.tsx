"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import { createProposalAction, updateProposalAction } from "@/features/sales/actions/proposal-actions";
import { formatMoney } from "@/features/sales/lib/format";
import type { ProposalDetail, LineItemType } from "@/features/sales/types";

type Row = { description: string; quantity: string; unitPrice: string; type: LineItemType };

const listToText = (v: string[]) => v.join("\n");
const textToList = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

export function ProposalBuilder({
  proposal,
  opportunities,
  defaultOpportunityId,
}: {
  proposal?: ProposalDetail;
  opportunities: { id: string; title: string }[];
  defaultOpportunityId?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});

  const [form, setForm] = useState({
    title: proposal?.title ?? "",
    clientName: proposal?.clientName ?? "",
    contactPerson: proposal?.contactPerson ?? "",
    clientEmail: proposal?.clientEmail ?? "",
    opportunityId: proposal?.opportunityId ?? defaultOpportunityId ?? "",
    logoUrl: proposal?.logoUrl ?? "",
    executiveSummary: proposal?.executiveSummary ?? "",
    scopeOfWork: proposal?.scopeOfWork ?? "",
    deliverables: listToText(proposal?.deliverables ?? []),
    timelineText: proposal?.timelineText ?? "",
    techStack: (proposal?.techStack ?? []).join(", "),
    paymentSchedule: proposal?.paymentSchedule ?? "",
    terms: proposal?.terms ?? "",
    currency: proposal?.currency ?? "USD",
    discountPct: proposal?.discountPct ?? 0,
    taxPct: proposal?.taxPct ?? 0,
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  const [rows, setRows] = useState<Row[]>(
    proposal?.lineItems.length
      ? proposal.lineItems.map((li) => ({ description: li.description, quantity: String(li.quantity), unitPrice: String(li.unitPrice), type: li.type }))
      : [{ description: "", quantity: "1", unitPrice: "0", type: "FIXED" }]
  );
  const setRow = (i: number, patch: Partial<Row>) => setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const addRow = () => setRows((prev) => [...prev, { description: "", quantity: "1", unitPrice: "0", type: "FIXED" }]);
  const removeRow = (i: number) => setRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));

  const totals = useMemo(() => {
    const subtotal = rows.reduce((s, r) => s + (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0), 0);
    const afterDiscount = subtotal - Math.round((subtotal * form.discountPct) / 100);
    const total = afterDiscount + Math.round((afterDiscount * form.taxPct) / 100);
    return { subtotal: Math.round(subtotal), discount: Math.round((subtotal * form.discountPct) / 100), tax: Math.round((afterDiscount * form.taxPct) / 100), total };
  }, [rows, form.discountPct, form.taxPct]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      deliverables: textToList(form.deliverables),
      techStack: form.techStack.split(",").map((s) => s.trim()).filter(Boolean),
      lineItems: rows
        .filter((r) => r.description.trim())
        .map((r) => ({ description: r.description, quantity: Number(r.quantity) || 0, unitPrice: Number(r.unitPrice) || 0, type: r.type })),
    };
    start(async () => {
      const result = proposal ? await updateProposalAction(proposal.id, payload) : await createProposalAction(payload);
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        router.push(`/admin/sales/proposals/${result.id ?? proposal?.id ?? ""}`);
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  const err = (k: string) => (errors[k]?.length ? <p className="text-xs text-destructive">{errors[k]![0]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Header</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Proposal title</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Proposal for…" />
            {err("title")}
          </div>
          <div className="space-y-1.5">
            <Label>Client name</Label>
            <Input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} />
            {err("clientName")}
          </div>
          <div className="space-y-1.5">
            <Label>Client contact</Label>
            <Input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Client email</Label>
            <Input type="email" value={form.clientEmail} onChange={(e) => set("clientEmail", e.target.value)} />
            {err("clientEmail")}
          </div>
          <div className="space-y-1.5">
            <Label>Linked opportunity</Label>
            <select value={form.opportunityId} onChange={(e) => set("opportunityId", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground">
              <option value="">None</option>
              {opportunities.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <MediaImageInput value={form.logoUrl} onChange={(url) => set("logoUrl", url)} label="Company logo" />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Content</h2>
        <div className="space-y-1.5">
          <Label>Executive summary</Label>
          <Textarea rows={3} value={form.executiveSummary} onChange={(e) => set("executiveSummary", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Scope of work</Label>
          <Textarea rows={4} value={form.scopeOfWork} onChange={(e) => set("scopeOfWork", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Deliverables (one per line)</Label>
            <Textarea rows={4} value={form.deliverables} onChange={(e) => set("deliverables", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Tech stack (comma-separated)</Label>
            <Textarea rows={4} value={form.techStack} onChange={(e) => set("techStack", e.target.value)} placeholder="Next.js, PostgreSQL, AWS" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Timeline</Label>
          <Textarea rows={3} value={form.timelineText} onChange={(e) => set("timelineText", e.target.value)} placeholder="Phase 1 — Discovery (2 weeks)…" />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Pricing / Quotation</h2>
          <Button type="button" variant="outline" size="sm" onClick={addRow}><Plus className="size-4" />Add line</Button>
        </div>
        <div className="mt-4 space-y-2">
          <div className="hidden gap-2 px-1 text-xs font-medium text-muted-foreground sm:grid sm:grid-cols-[1fr_5rem_7rem_6rem_7rem_2rem]">
            <span>Description</span><span>Type</span><span>Qty / Hours</span><span>Unit price</span><span className="text-right">Amount</span><span />
          </div>
          {rows.map((r, i) => {
            const amount = (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0);
            return (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_5rem_7rem_6rem_7rem_2rem] sm:items-center">
                <Input placeholder="Line item" value={r.description} onChange={(e) => setRow(i, { description: e.target.value })} />
                <select value={r.type} onChange={(e) => setRow(i, { type: e.target.value as LineItemType })} className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground">
                  <option value="FIXED">Fixed</option>
                  <option value="HOURLY">Hourly</option>
                </select>
                <Input type="number" min={0} step="0.5" value={r.quantity} onChange={(e) => setRow(i, { quantity: e.target.value })} />
                <Input type="number" min={0} value={r.unitPrice} onChange={(e) => setRow(i, { unitPrice: e.target.value })} />
                <span className="px-1 text-right text-sm font-medium text-foreground">{formatMoney(Math.round(amount), form.currency)}</span>
                <button type="button" onClick={() => removeRow(i)} aria-label="Remove line" className="justify-self-end text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col items-end gap-2 border-t border-border pt-4 text-sm">
          <div className="flex w-full max-w-xs items-center justify-between gap-4">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium text-foreground">{formatMoney(totals.subtotal, form.currency)}</span>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-muted-foreground">Discount
              <Input type="number" min={0} max={100} value={form.discountPct} onChange={(e) => set("discountPct", Number(e.target.value))} className="h-7 w-16" />%
            </span>
            <span className="text-foreground">−{formatMoney(totals.discount, form.currency)}</span>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-muted-foreground">Tax
              <Input type="number" min={0} max={100} value={form.taxPct} onChange={(e) => set("taxPct", Number(e.target.value))} className="h-7 w-16" />%
            </span>
            <span className="text-foreground">{formatMoney(totals.tax, form.currency)}</span>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between gap-4 border-t border-border pt-2">
            <span className="font-semibold text-foreground">Grand total</span>
            <span className="font-heading text-lg font-semibold text-foreground">{formatMoney(totals.total, form.currency)}</span>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between gap-4">
            <span className="text-muted-foreground">Currency</span>
            <Input value={form.currency} onChange={(e) => set("currency", e.target.value)} className="h-7 w-20" />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Payment & terms</h2>
        <div className="space-y-1.5">
          <Label>Payment schedule</Label>
          <Textarea rows={3} value={form.paymentSchedule} onChange={(e) => set("paymentSchedule", e.target.value)} placeholder="50% upfront, 50% on delivery…" />
        </div>
        <div className="space-y-1.5">
          <Label>Terms & conditions</Label>
          <Textarea rows={4} value={form.terms} onChange={(e) => set("terms", e.target.value)} />
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Cancel</Button>
        <Button type="submit" disabled={pending || !form.title || !form.clientName}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {proposal ? "Save proposal" : "Create proposal"}
        </Button>
      </div>
    </form>
  );
}
