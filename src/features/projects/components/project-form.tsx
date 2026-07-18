"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { createProjectAction, updateProjectAction } from "@/features/projects/actions/project-actions";
import { PROJECT_STATUS_LABEL, PROJECT_PRIORITY_LABEL } from "@/features/projects/lib/constants";
import type { Project } from "@/features/projects/types";

const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const selectClass = "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED", "ARCHIVED"] as const;
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export function ProjectForm({
  project,
  clients,
  users,
}: {
  project?: Project;
  clients: { id: string; companyName: string }[];
  users: { id: string; name: string }[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [form, setForm] = useState({
    clientId: project?.clientId ?? clients[0]?.id ?? "",
    name: project?.name ?? "",
    description: project?.description ?? "",
    status: (project?.status ?? "PLANNING") as (typeof STATUSES)[number],
    priority: (project?.priority ?? "MEDIUM") as (typeof PRIORITIES)[number],
    budget: project?.budget != null ? String(project.budget) : "",
    currency: project?.currency ?? "USD",
    startDate: dstr(project?.startDate),
    endDate: dstr(project?.endDate),
    estimatedCompletion: dstr(project?.estimatedCompletion),
    progress: project?.progress ?? 0,
    managerId: project?.managerId ?? "",
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = project ? await updateProjectAction(project.id, form) : await createProjectAction(form);
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        router.push(`/admin/projects/${result.id ?? project?.id ?? ""}`);
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Client</Label>
          <select value={form.clientId} onChange={(e) => set("clientId", e.target.value)} className={selectClass}>
            {clients.length === 0 && <option value="">No clients — create one first</option>}
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.companyName}</option>
            ))}
          </select>
          {errors.clientId?.length ? <p className="text-xs text-destructive">{errors.clientId[0]}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label>Project manager</Label>
          <select value={form.managerId} onChange={(e) => set("managerId", e.target.value)} className={selectClass}>
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Project name</Label>
        <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
        {errors.name?.length ? <p className="text-xs text-destructive">{errors.name[0]}</p> : null}
      </div>
      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <select value={form.status} onChange={(e) => set("status", e.target.value as typeof form.status)} className={selectClass}>
            {STATUSES.map((st) => <option key={st} value={st}>{PROJECT_STATUS_LABEL[st]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <select value={form.priority} onChange={(e) => set("priority", e.target.value as typeof form.priority)} className={selectClass}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PROJECT_PRIORITY_LABEL[p]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Progress (%)</Label>
          <Input type="number" min={0} max={100} value={form.progress} onChange={(e) => set("progress", Number(e.target.value))} />
        </div>
        <div className="space-y-1.5">
          <Label>Budget</Label>
          <Input type="number" min={0} value={form.budget} onChange={(e) => set("budget", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Currency</Label>
          <Input value={form.currency} onChange={(e) => set("currency", e.target.value)} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Start date</Label>
          <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>End date</Label>
          <Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Est. completion</Label>
          <Input type="date" value={form.estimatedCompletion} onChange={(e) => set("estimatedCompletion", e.target.value)} />
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Cancel</Button>
        <Button type="submit" disabled={pending || !form.clientId}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {project ? "Save project" : "Create project"}
        </Button>
      </div>
    </form>
  );
}
