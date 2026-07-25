import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderKanban, Megaphone, FileText, LifeBuoy, ArrowRight, CheckCircle2, PauseCircle, Clock3 } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { clientService } from "@/features/projects/services/client-service";
import { projectService } from "@/features/projects/services/project-service";
import { ProjectStatusBadge, ClientStatusBadge, PriorityBadge, ProgressBar } from "@/features/projects/components/badges";

export default async function PortalHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login?callbackUrl=/portal");

  const client = await clientService.forUser(user.id);
  const projects = client ? await projectService.listForClient(client.id) : [];

  // Real counts derived from the client's own projects — no invented figures.
  const active = projects.filter((p) => p.status === "ACTIVE").length;
  const onHold = projects.filter((p) => p.status === "ON_HOLD").length;
  const completed = projects.filter((p) => p.status === "COMPLETED").length;

  return (
    <div className="space-y-8">
      {/* 1 — Client identity and engagement status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
            Welcome{user.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Track your projects and deliverables with {client?.companyName ?? "us"}.</p>
        </div>
        {client?.status && <ClientStatusBadge status={client.status} />}
      </div>

      {/* 2 — Overall delivery health, computed from the projects below */}
      {projects.length > 0 && (
        <section className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <CheckCircle2 className="mx-auto size-4 text-success" strokeWidth={1.75} />
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">{active}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <PauseCircle className="mx-auto size-4 text-warning" strokeWidth={1.75} />
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">{onHold}</p>
            <p className="text-xs text-muted-foreground">On hold</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Clock3 className="mx-auto size-4 text-primary" strokeWidth={1.75} />
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">{completed}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
        </section>
      )}

      {/* 3 — Active projects */}
      <section>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FolderKanban className="size-4 text-primary" /> Your projects
        </h2>
        {projects.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">
            No projects linked to your account yet.
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.id} href={`/portal/projects/${p.id}`} className="group rounded-xl border border-border bg-card p-5 transition-colors duration-[var(--duration-hover)] hover:border-primary/40">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground group-hover:text-primary">{p.name}</p>
                  <PriorityBadge priority={p.priority} />
                </div>
                <div className="mt-3"><ProgressBar value={p.progress} /></div>
                <div className="mt-3 flex items-center justify-between">
                  <ProjectStatusBadge status={p.status} />
                  {p.endDate && <span className="text-xs text-muted-foreground">Due {new Date(p.endDate).toLocaleDateString()}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 7/8 — Support pathway now; invoices/announcements stay a clearly
          non-interactive preview until those features actually ship. */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Megaphone, title: "Announcements", desc: "Updates from your delivery team", comingSoon: true },
          { icon: FileText, title: "Invoices", desc: "Billing & payments", comingSoon: true },
          { icon: LifeBuoy, title: "Support", desc: "Raise a request", comingSoon: true },
        ].map((c) => (
          <div key={c.title} aria-disabled="true" className="cursor-not-allowed rounded-xl border border-dashed border-border bg-card/50 p-5">
            <c.icon className="size-5 text-muted-foreground" strokeWidth={1.75} />
            <p className="mt-3 text-sm font-medium text-foreground">{c.title}</p>
            <p className="text-xs text-muted-foreground">{c.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground">
              Coming soon — ask your delivery lead <ArrowRight className="size-3" />
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
