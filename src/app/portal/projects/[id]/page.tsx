import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft, Flag } from "lucide-react";

import { cn } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth-guard";
import { clientService } from "@/features/projects/services/client-service";
import { projectService } from "@/features/projects/services/project-service";
import { ProjectStatusBadge, ProgressBar } from "@/features/projects/components/badges";
import { MEMBER_ROLE_LABEL, MILESTONE_STATUS_LABEL } from "@/features/projects/lib/constants";

const fmt = (d: Date | null) => (d ? new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—");
const DOT: Record<string, string> = { PENDING: "bg-muted-foreground/40", IN_PROGRESS: "bg-warning", COMPLETED: "bg-success" };
// Paired foreground per dot colour — avoids a hardcoded white flag icon
// losing contrast against the brighter dark-mode warning/success tones.
const DOT_FOREGROUND: Record<string, string> = { PENDING: "text-background", IN_PROGRESS: "text-warning-foreground", COMPLETED: "text-success-foreground" };

export default async function PortalProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login?callbackUrl=/portal");

  const { id } = await params;
  const [client, project] = await Promise.all([clientService.forUser(user.id), projectService.getDetail(id)]);
  // Ownership guard — clients can only view their own projects.
  if (!project || !client || project.client.id !== client.id) notFound();

  return (
    <div className="space-y-6">
      <Link href="/portal" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> All projects
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">{project.name}</h1>
        <ProjectStatusBadge status={project.status} />
      </div>
      <div className="max-w-sm"><ProgressBar value={project.progress} /></div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Overview</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{project.description || "No description available."}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
              <div><dt className="text-xs text-muted-foreground">Start</dt><dd className="text-foreground">{fmt(project.startDate)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Target</dt><dd className="text-foreground">{fmt(project.endDate)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Progress</dt><dd className="text-foreground">{project.progress}%</dd></div>
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Timeline & milestones</h2>
            {project.milestones.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No milestones published yet.</p>
            ) : (
              <ol className="relative mt-4 space-y-4 border-l border-border pl-6">
                {project.milestones.map((m) => (
                  <li key={m.id} className="relative">
                    <span className={cn("absolute -left-[27px] top-1 flex size-4 items-center justify-center rounded-full ring-4 ring-background", DOT[m.status])}>
                      <Flag className={cn("size-2.5", DOT_FOREGROUND[m.status])} />
                    </span>
                    <p className="text-sm font-medium text-foreground">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{fmt(m.dueDate)} · {MILESTONE_STATUS_LABEL[m.status]}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Delivery team</h2>
          {project.members.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Team is being assembled.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {project.members.map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-sm">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">{m.name.charAt(0)}</span>
                  <span className="text-foreground">{m.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{MEMBER_ROLE_LABEL[m.role]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
