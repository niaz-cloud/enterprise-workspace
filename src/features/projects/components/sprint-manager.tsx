"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { createSprintAction, updateSprintAction } from "@/features/projects/actions/project-actions";
import { SPRINT_STATUS_LABEL } from "@/features/projects/lib/constants";
import type { SprintView } from "@/features/projects/types";

const selectClass = "h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground";
const STATUSES = ["PLANNED", "ACTIVE", "COMPLETED"] as const;
const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export function SprintManager({ projectId, sprints, canManage }: { projectId: string; sprints: SprintView[]; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [form, setForm] = useState({ name: "", goal: "", startDate: "", endDate: "" });

  function create() {
    if (!form.name.trim()) return;
    start(async () => {
      const r = await createSprintAction(projectId, { ...form, status: "PLANNED" });
      toast({ title: r.ok ? (r.message ?? "Created") : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) {
        setForm({ name: "", goal: "", startDate: "", endDate: "" });
        router.refresh();
      }
    });
  }

  function setStatus(s: SprintView, status: string) {
    start(async () => {
      const r = await updateSprintAction(s.id, projectId, {
        name: s.name,
        goal: s.goal ?? "",
        startDate: dstr(s.startDate),
        endDate: dstr(s.endDate),
        status,
      });
      toast({ title: r.ok ? "Sprint updated" : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {canManage && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Sprint name</Label><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Sprint 1" /></div>
            <div className="space-y-1.5"><Label>Goal</Label><Input value={form.goal} onChange={(e) => setForm((p) => ({ ...p, goal: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Start</Label><Input type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>End</Label><Input type="date" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} /></div>
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={create} disabled={pending || !form.name.trim()}>
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Add sprint
            </Button>
          </div>
        </div>
      )}

      {sprints.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">No sprints yet.</div>
      ) : (
        <ul className="space-y-3">
          {sprints.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
              <div>
                <p className="text-sm font-medium text-foreground">{s.name}</p>
                {s.goal && <p className="text-xs text-muted-foreground">{s.goal}</p>}
                <p className="mt-0.5 text-xs text-muted-foreground">{s.taskCount} tasks{s.endDate ? ` · ends ${new Date(s.endDate).toLocaleDateString()}` : ""}</p>
              </div>
              {canManage ? (
                <select value={s.status} onChange={(e) => setStatus(s, e.target.value)} className={selectClass} disabled={pending}>
                  {STATUSES.map((st) => <option key={st} value={st}>{SPRINT_STATUS_LABEL[st]}</option>)}
                </select>
              ) : (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{SPRINT_STATUS_LABEL[s.status]}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
