"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Check, Trash2, CalendarClock, Bell } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ACTIVITY_TYPE_LABEL } from "@/features/sales/lib/constants";
import { createActivityAction, toggleActivityAction, deleteActivityAction } from "@/features/sales/actions/activity-actions";
import type { SalesActivity, Meeting, SalesActivityType } from "@/features/sales/types";

const selectClass = "h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const ACTIVITY_TYPES: SalesActivityType[] = ["CALL", "MEETING", "EMAIL", "FOLLOW_UP", "DEMO", "DISCOVERY"];

export function ActivitiesView({
  activities,
  upcomingActivities,
  upcomingMeetings,
  canManage,
}: {
  activities: SalesActivity[];
  upcomingActivities: SalesActivity[];
  upcomingMeetings: Meeting[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();
  const [act, setAct] = useState({ type: "CALL" as SalesActivityType, subject: "", dueDate: "" });

  function run(fn: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? r.message ?? "Saved" : r.error ?? "Failed", variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!act.subject.trim()) return;
    run(async () => {
      const r = await createActivityAction(act);
      if (r.ok) setAct({ type: "CALL", subject: "", dueDate: "" });
      return r;
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Bell className="size-4" />Upcoming activities</h2>
          {upcomingActivities.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nothing due soon.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {upcomingActivities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-foreground">{a.subject}</span>
                  <span className="text-xs text-muted-foreground">{a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground"><CalendarClock className="size-4" />Upcoming meetings</h2>
          {upcomingMeetings.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No meetings scheduled.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {upcomingMeetings.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-foreground">{m.title}</span>
                  <span className="text-xs text-muted-foreground">{new Date(m.scheduledAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {canManage && (
        <form onSubmit={add} className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-border p-4">
          <select value={act.type} onChange={(e) => setAct((p) => ({ ...p, type: e.target.value as SalesActivityType }))} className={selectClass}>
            {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{ACTIVITY_TYPE_LABEL[t]}</option>)}
          </select>
          <Input className="min-w-48 flex-1" placeholder="Subject" value={act.subject} onChange={(e) => setAct((p) => ({ ...p, subject: e.target.value }))} />
          <Input type="date" value={act.dueDate} onChange={(e) => setAct((p) => ({ ...p, dueDate: e.target.value }))} className="w-40" />
          <Button type="submit"><Plus className="size-4" />Log</Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 font-medium">Status</th>
              {canManage && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activities.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No activities logged.</td></tr>
            ) : (
              activities.map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className={cn("px-4 py-3", a.completed ? "text-muted-foreground line-through" : "font-medium text-foreground")}>{a.subject}</td>
                  <td className="px-4 py-3 text-muted-foreground">{ACTIVITY_TYPE_LABEL[a.type]}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2 py-0.5 text-xs", a.completed ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground")}>{a.completed ? "Done" : "Open"}</span>
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => run(() => toggleActivityAction(a.id, !a.completed))} aria-label="Toggle" className={cn("rounded p-1 hover:bg-muted", a.completed ? "text-emerald-500" : "text-muted-foreground")}><Check className="size-4" /></button>
                        <button onClick={() => run(() => deleteActivityAction(a.id))} aria-label="Delete" className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
