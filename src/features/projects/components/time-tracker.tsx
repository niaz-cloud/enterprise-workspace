"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { addTimeEntryAction } from "@/features/projects/actions/task-actions";
import type { TimeEntryView } from "@/features/projects/types";

const selectClass = "h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const hours = (min: number) => (min / 60).toFixed(1);

export function TimeTracker({
  projectId,
  entries,
  summary,
  tasks,
  canManage,
}: {
  projectId: string;
  entries: TimeEntryView[];
  summary: { totalMinutes: number; billableMinutes: number };
  tasks: { id: string; title: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [form, setForm] = useState({ minutes: "", taskId: "", billable: true, note: "" });

  function log() {
    const mins = Number(form.minutes);
    if (!mins || mins <= 0) return;
    start(async () => {
      const r = await addTimeEntryAction(projectId, { minutes: mins, taskId: form.taskId, billable: form.billable, note: form.note });
      toast({ title: r.ok ? (r.message ?? "Logged") : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) { setForm({ minutes: "", taskId: "", billable: true, note: "" }); router.refresh(); }
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Total hours</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{hours(summary.totalMinutes)}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Billable hours</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{hours(summary.billableMinutes)}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Entries</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{entries.length}</p></div>
      </div>

      {canManage && (
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-4">
          <div className="space-y-1.5"><Label>Minutes</Label><Input type="number" min={1} value={form.minutes} onChange={(e) => setForm((p) => ({ ...p, minutes: e.target.value }))} className="w-28" /></div>
          <div className="flex-1 space-y-1.5">
            <Label>Task (optional)</Label>
            <select value={form.taskId} onChange={(e) => setForm((p) => ({ ...p, taskId: e.target.value }))} className={`${selectClass} w-full`}>
              <option value="">General</option>
              {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-1.5 pb-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={form.billable} onChange={(e) => setForm((p) => ({ ...p, billable: e.target.checked }))} /> Billable
          </label>
          <Button size="sm" onClick={log} disabled={pending || !form.minutes}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}Log time
          </Button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">No time logged yet.</div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span className="min-w-0">
                <span className="text-foreground">{e.taskTitle ?? "General"}</span>
                <span className="ml-2 text-xs text-muted-foreground">{e.userName} · {new Date(e.spentOn).toLocaleDateString()}</span>
                {e.note && <span className="block text-xs text-muted-foreground">{e.note}</span>}
              </span>
              <span className="shrink-0 text-right">
                <span className="font-medium text-foreground">{hours(e.minutes)}h</span>
                {e.billable && <span className="ml-2 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400">Billable</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
