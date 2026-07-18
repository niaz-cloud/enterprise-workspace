import { notFound } from "next/navigation";
import { ListTodo, CheckCircle2, CircleDot, AlertTriangle } from "lucide-react";

import { StatCard } from "@/components/admin/stat-card";
import { projectService } from "@/features/projects/services/project-service";
import { MEMBER_ROLE_LABEL, MILESTONE_STATUS_LABEL, SPRINT_STATUS_LABEL } from "@/features/projects/lib/constants";

function fmt(d: Date | null) {
  return d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
}

export default async function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await projectService.getDetail(id);
  if (!project) notFound();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={ListTodo} label="Total tasks" value={String(project.counts.total)} />
        <StatCard icon={CheckCircle2} label="Done" value={String(project.counts.done)} />
        <StatCard icon={CircleDot} label="Open" value={String(project.counts.open)} />
        <StatCard icon={AlertTriangle} label="Overdue" value={String(project.counts.overdue)} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
              {project.description || "No description provided."}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-4">
              <div><dt className="text-xs text-muted-foreground">Start</dt><dd className="text-foreground">{fmt(project.startDate)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">End</dt><dd className="text-foreground">{fmt(project.endDate)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Budget</dt><dd className="text-foreground">{project.budget != null ? `${project.currency} ${project.budget.toLocaleString()}` : "—"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Manager</dt><dd className="text-foreground">{project.manager?.name ?? "—"}</dd></div>
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Milestones</h2>
            {project.milestones.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No milestones yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {project.milestones.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-foreground">{m.title}</span>
                    <span className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{fmt(m.dueDate)}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5">{MILESTONE_STATUS_LABEL[m.status]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Team</h2>
            {project.members.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No members assigned.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {project.members.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                        {m.name.charAt(0)}
                      </span>
                      <span className="text-foreground">{m.name}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{MEMBER_ROLE_LABEL[m.role]}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Sprints</h2>
            {project.sprints.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No sprints yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {project.sprints.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2">
                    <span className="text-foreground">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{SPRINT_STATUS_LABEL[s.status]} · {s.taskCount}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
