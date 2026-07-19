"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { formatMoney } from "@/features/sales/lib/format";
import { CONTRACT_STATUS_LABEL } from "@/features/sales/lib/constants";
import { ContractStatusBadge } from "@/features/sales/components/badges";
import { createContractAction, updateContractAction, deleteContractAction } from "@/features/sales/actions/contract-actions";
import type { Contract, ContractStatus } from "@/features/sales/types";

const selectClass = "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const STATUSES: ContractStatus[] = ["DRAFT", "ACTIVE", "EXPIRED", "RENEWED", "TERMINATED"];
const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

type FormState = {
  number: string;
  title: string;
  status: ContractStatus;
  value: string;
  currency: string;
  startDate: string;
  endDate: string;
  renewalDate: string;
  signedDate: string;
  documentUrl: string;
  notes: string;
};

function toForm(c?: Contract): FormState {
  return {
    number: c?.number ?? "",
    title: c?.title ?? "",
    status: c?.status ?? "DRAFT",
    value: c?.value != null ? String(c.value) : "",
    currency: c?.currency ?? "USD",
    startDate: dstr(c?.startDate),
    endDate: dstr(c?.endDate),
    renewalDate: dstr(c?.renewalDate),
    signedDate: dstr(c?.signedDate),
    documentUrl: c?.documentUrl ?? "",
    notes: c?.notes ?? "",
  };
}

export function ContractsManager({ items, canManage }: { items: Contract[]; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<{ id: string | null } | null>(null);
  const [form, setForm] = useState<FormState>(toForm());
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((p) => ({ ...p, [k]: v }));

  function open(c?: Contract) {
    setForm(toForm(c));
    setErrors({});
    setEditing({ id: c?.id ?? null });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = editing?.id ? await updateContractAction(editing.id, form) : await createContractAction(form);
      if (r.ok) {
        toast({ title: r.message ?? "Saved", variant: "success" });
        setEditing(null);
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        toast({ title: r.error, variant: "error" });
      }
    });
  }

  function remove(c: Contract) {
    if (!confirm(`Delete contract ${c.number}?`)) return;
    start(async () => {
      const r = await deleteContractAction(c.id);
      toast({ title: r.ok ? "Contract deleted" : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  const err = (k: string) => (errors[k]?.length ? <p className="text-xs text-destructive">{errors[k]![0]}</p> : null);

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button onClick={() => open()}><Plus className="size-4" />New contract</Button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No contracts yet.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Contract</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">Start</th>
                <th className="px-4 py-3 font-medium">End</th>
                {canManage && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.number}{c.documentUrl && " · has document"}</p>
                  </td>
                  <td className="px-4 py-3"><ContractStatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 font-medium text-foreground">{c.value != null ? formatMoney(c.value, c.currency) : "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.startDate ? new Date(c.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.endDate ? new Date(c.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => open(c)} aria-label="Edit" className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="size-4" /></button>
                        <button onClick={() => remove(c)} aria-label="Delete" className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8">
          <div className="w-full max-w-xl rounded-xl border border-border bg-card p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-foreground">{editing.id ? "Edit contract" : "New contract"}</h2>
              <button onClick={() => setEditing(null)} aria-label="Close" className="text-muted-foreground hover:text-foreground"><X className="size-5" /></button>
            </div>
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Contract number</Label>
                  <Input value={form.number} onChange={(e) => set("number", e.target.value)} placeholder="CTR-0001" />
                  {err("number")}
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <select value={form.status} onChange={(e) => set("status", e.target.value as ContractStatus)} className={selectClass}>
                    {STATUSES.map((s) => <option key={s} value={s}>{CONTRACT_STATUS_LABEL[s]}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
                  {err("title")}
                </div>
                <div className="space-y-1.5">
                  <Label>Value</Label>
                  <Input type="number" min={0} value={form.value} onChange={(e) => set("value", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Currency</Label>
                  <Input value={form.currency} onChange={(e) => set("currency", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Start date</Label>
                  <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>End date</Label>
                  <Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Renewal date</Label>
                  <Input type="date" value={form.renewalDate} onChange={(e) => set("renewalDate", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Signed date</Label>
                  <Input type="date" value={form.signedDate} onChange={(e) => set("signedDate", e.target.value)} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Document URL</Label>
                  <Input value={form.documentUrl} onChange={(e) => set("documentUrl", e.target.value)} placeholder="https://…" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Notes</Label>
                  <Textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={pending}>Cancel</Button>
                <Button type="submit" disabled={pending || !form.number || !form.title}>
                  {pending && <LoaderCircle className="size-4 animate-spin" />}
                  {editing.id ? "Save" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
