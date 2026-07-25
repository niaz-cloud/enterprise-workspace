import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search, FolderKanban, Activity, CheckCircle2, AlertTriangle, ListTodo, Clock } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatCard } from "@/components/admin/stat-card";
import { DataPagination } from "@/components/admin/data-pagination";
import { projectService } from "@/features/projects/services/project-service";
import { pmAnalyticsService } from "@/features/projects/services/pm-analytics-service";
import { projectFilterSchema } from "@/features/projects/validation/schemas";
import { ProjectsTable } from "@/features/projects/components/projects-table";
import { PROJECT_STATUS_LABEL } from "@/features/projects/lib/constants";

export const metadata: Metadata = { title: "Projects", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}
const STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"] as const;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_PROJECTS)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_PROJECTS);

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = projectFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, dash] = await Promise.all([projectService.list(filter), pmAnalyticsService.dashboard()]);
  const activeStatus = filter.status ?? "";

  const cards = [
    { icon: FolderKanban, label: "Projects", value: String(dash.kpis.totalProjects) },
    { icon: Activity, label: "Active", value: String(dash.kpis.activeProjects) },
    { icon: CheckCircle2, label: "Completed", value: String(dash.kpis.completedProjects) },
    { icon: AlertTriangle, label: "At Risk", value: String(dash.kpis.atRisk), hint: "Past due date" },
    { icon: ListTodo, label: "Open Tasks", value: String(dash.kpis.openTasks) },
    { icon: Clock, label: "Overdue Tasks", value: String(dash.kpis.overdueTasks) },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">Delivery workspace across all clients.</p>
        </div>
        {canManage && (
          <Button render={<Link href="/admin/projects/new" />} nativeButton={false}>
            <Plus className="size-4" />
            New project
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <StatCard key={c.label} icon={c.icon} label={c.label} value={c.value} hint={c.hint} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/projects" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={filter.search ?? ""} placeholder="Search projects…" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-1">
          <Link href="/admin/projects" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!activeStatus ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>
            All
          </Link>
          {STATUSES.map((st) => (
            <Link key={st} href={`/admin/projects?status=${st}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${activeStatus === st ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>
              {PROJECT_STATUS_LABEL[st]}
            </Link>
          ))}
        </div>
      </div>

      <ProjectsTable items={items} canManage={canManage} />
      <DataPagination meta={meta} noun="project" />
    </div>
  );
}
