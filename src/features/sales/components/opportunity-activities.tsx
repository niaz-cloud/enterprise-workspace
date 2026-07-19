"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Check, Trash2, Phone, CalendarClock } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { ACTIVITY_TYPE_LABEL } from "@/features/sales/lib/constants";
import {
  createActivityAction,
  toggleActivityAction,
  deleteActivityAction,
  createMeetingAction,
  deleteMeetingAction,
} from "@/features/sales/actions/activity-actions";
import type { SalesActivity, Meeting, SalesActivityType } from "@/features/sales/types";

const selectClass = "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const ACTIVITY_TYPES: SalesActivityType[] = ["CALL", "MEETING", "EMAIL", "FOLLOW_UP", "DEMO", "DISCOVERY"];

export function OpportunityActivities({
  opportunityId,
  activities,
  meetings,
  canManage,
}: {
  opportunityId: string;
  activities: SalesActivity[];
  meetings: Meeting[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();
  const [tab, setTab] = useState<"activities" | "meetings">("activities");
  const [act, setAct] = useState({ type: "CALL" as SalesActivityType, subject: "", dueDate: "", notes: "" });
  const [meeting, setMeeting] = useState({ title: "", scheduledAt: "", agenda: "" });

  function run(fn: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? r.message ?? "Saved" : r.error ?? "Failed", variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  function addActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!act.subject.trim()) return;
    run(async () => {
      const r = await createActivityAction({ ...act, opportunityId });
      if (r.ok) setAct({ type: "CALL", subject: "", dueDate: "", notes: "" });
      return r;
    });
  }

  function addMeeting(e: React.FormEvent) {
    e.preventDefault();
    if (!meeting.title.trim() || !meeting.scheduledAt) return;
    run(async () => {
      const r = await createMeetingAction({ ...meeting, opportunityId });
      if (r.ok) setMeeting({ title: "", scheduledAt: "", agenda: "" });
      return r;
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex gap-1 border-b border-border p-2">
        {(["activities", "meetings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn("rounded-lg px-3 py-1.5 text-sm font-medium capitalize", tab === t ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}
          >
            {t} ({t === "activities" ? activities.length : meetings.length})
          </button>
        ))}
      </div>

      {tab === "activities" ? (
        <div className="space-y-3 p-4">
          {canManage && (
            <form onSubmit={addActivity} className="grid gap-2 rounded-lg border border-dashed border-border p-3 sm:grid-cols-2">
              <select value={act.type} onChange={(e) => setAct((p) => ({ ...p, type: e.target.value as SalesActivityType }))} className={selectClass}>
                {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{ACTIVITY_TYPE_LABEL[t]}</option>)}
              </select>
              <Input type="date" value={act.dueDate} onChange={(e) => setAct((p) => ({ ...p, dueDate: e.target.value }))} />
              <Input className="sm:col-span-2" placeholder="Subject" value={act.subject} onChange={(e) => setAct((p) => ({ ...p, subject: e.target.value }))} />
              <Textarea className="sm:col-span-2" rows={2} placeholder="Notes" value={act.notes} onChange={(e) => setAct((p) => ({ ...p, notes: e.target.value }))} />
              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" size="sm"><Plus className="size-4" />Log activity</Button>
              </div>
            </form>
          )}
          {activities.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No activities logged.</p>
          ) : (
            <ul className="space-y-2">
              {activities.map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm font-medium", a.completed ? "text-muted-foreground line-through" : "text-foreground")}>{a.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {ACTIVITY_TYPE_LABEL[a.type]}
                      {a.dueDate && ` · due ${new Date(a.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                    </p>
                    {a.notes && <p className="mt-1 text-xs text-muted-foreground">{a.notes}</p>}
                  </div>
                  {canManage && (
                    <div className="flex shrink-0 gap-1">
                      <button onClick={() => run(() => toggleActivityAction(a.id, !a.completed))} aria-label="Toggle complete" className={cn("rounded p-1 hover:bg-muted", a.completed ? "text-emerald-500" : "text-muted-foreground")}>
                        <Check className="size-4" />
                      </button>
                      <button onClick={() => run(() => deleteActivityAction(a.id))} aria-label="Delete" className="rounded p-1 text-muted-foreground hover:text-destructive">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-3 p-4">
          {canManage && (
            <form onSubmit={addMeeting} className="grid gap-2 rounded-lg border border-dashed border-border p-3 sm:grid-cols-2">
              <Input className="sm:col-span-2" placeholder="Meeting title" value={meeting.title} onChange={(e) => setMeeting((p) => ({ ...p, title: e.target.value }))} />
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">When</Label>
                <Input type="datetime-local" value={meeting.scheduledAt} onChange={(e) => setMeeting((p) => ({ ...p, scheduledAt: e.target.value }))} />
              </div>
              <Textarea className="sm:col-span-2" rows={2} placeholder="Agenda" value={meeting.agenda} onChange={(e) => setMeeting((p) => ({ ...p, agenda: e.target.value }))} />
              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" size="sm"><Plus className="size-4" />Schedule</Button>
              </div>
            </form>
          )}
          {meetings.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No meetings scheduled.</p>
          ) : (
            <ul className="space-y-2">
              {meetings.map((m) => (
                <li key={m.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{new Date(m.scheduledAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                    {m.agenda && <p className="mt-1 text-xs text-muted-foreground">{m.agenda}</p>}
                  </div>
                  {canManage && (
                    <button onClick={() => run(() => deleteMeetingAction(m.id))} aria-label="Delete" className="rounded p-1 text-muted-foreground hover:text-destructive">
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
