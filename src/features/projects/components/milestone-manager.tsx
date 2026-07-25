"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Flag, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { createMilestoneAction, updateMilestoneAction, deleteMilestoneAction } from "@/features/projects/actions/project-actions";
import { MILESTONE_STATUS_LABEL } from "@/features/projects/lib/constants";
import type { MilestoneView } from "@/features/projects/types";

const selectClass = "h-8 rounded-lg border border-border bg-background px-2 text-xs text-foreground";
const STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;
const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const DOT: Record<string, string> = { PENDING: "bg-muted-foreground/40", IN_PROGRESS: "bg-warning", COMPLETED: "bg-success" };
// Paired foreground per dot colour — avoids a hardcoded white flag icon
// losing contrast against the brighter dark-mode warning/success tones.
const DOT_FOREGROUND: Record<string, string> = { PENDING: "text-background", IN_PROGRESS: "text-warning-foreground", COMPLETED: "text-success-foreground" };

export function MilestoneManager({ projectId, milestones, canManage }: { projectId: string; milestones: MilestoneView[]; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [form, setForm] = useState({ title: "", dueDate: "" });

  function create() {
    if (!form.title.trim()) return;
    start(async () => {
      const r = await createMilestoneAction(projectId, { ...form, status: "PENDING" });
      toast({ title: r.ok ? (r.message ?? "Added") : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) { setForm({ title: "", dueDate: "" }); router.refresh(); }
    });
  }
  function setStatus(m: MilestoneView, status: string) {
    start(async () => {
      const r = await updateMilestoneAction(m.id, projectId, { title: m.title, description: m.description ?? "", dueDate: dstr(m.dueDate), status });
      if (r.ok) router.refresh();
      else toast({ title: r.error, variant: "error" });
    });
  }
  function remove(id: string) {
    start(async () => {
      const r = await deleteMilestoneAction(id, projectId);
      toast({ title: r.ok ? "Deleted" : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {canManage && (
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-4">
          <div className="flex-1 space-y-1.5"><Label>Milestone</Label><Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="MVP delivery" /></div>
          <div className="space-y-1.5"><Label>Due date</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} /></div>
          <Button size="sm" onClick={create} disabled={pending || !form.title.trim()}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}Add
          </Button>
        </div>
      )}

      {milestones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">No milestones on the timeline yet.</div>
      ) : (
        <ol className="relative space-y-4 border-l border-border pl-6">
          {milestones.map((m) => (
            <li key={m.id} className="relative">
              <span className={cn("absolute -left-[27px] top-1 flex size-4 items-center justify-center rounded-full ring-4 ring-background", DOT[m.status])}>
                <Flag className={cn("size-2.5", DOT_FOREGROUND[m.status])} />
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{m.title}</p>
                  <p className="text-xs text-muted-foreground">{m.dueDate ? new Date(m.dueDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "No date"}</p>
                </div>
                <div className="flex items-center gap-2">
                  {canManage ? (
                    <select value={m.status} onChange={(e) => setStatus(m, e.target.value)} className={selectClass} disabled={pending}>
                      {STATUSES.map((st) => <option key={st} value={st}>{MILESTONE_STATUS_LABEL[st]}</option>)}
                    </select>
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{MILESTONE_STATUS_LABEL[m.status]}</span>
                  )}
                  {canManage && (
                    <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => remove(m.id)} disabled={pending}>
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
