import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { pmAnalyticsService } from "@/features/projects/services/pm-analytics-service";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { DonutChart, BarSeries } from "@/features/analytics/components/charts";

const hours = (min: number) => (min / 60).toFixed(1);

export default async function ProjectAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { authorized } = await checkPermission(PERMISSIONS.VIEW_PROJECTS);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const a = await pmAnalyticsService.projectAnalytics(id);
  const completion = a.points.total > 0 ? Math.round((a.points.done / a.points.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Story point completion</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{completion}%</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Points (done / total)</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{a.points.done}/{a.points.total}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Hours logged</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{hours(a.time.totalMinutes)}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Budget</p><p className="mt-1 font-heading text-2xl font-semibold text-foreground">{a.budget != null ? `${a.currency} ${a.budget.toLocaleString()}` : "—"}</p></div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Task distribution" description="By status" empty={a.statusDistribution.every((s) => s.value === 0)}>
          <DonutChart data={a.statusDistribution} />
        </ChartCard>
        <ChartCard title="Priority breakdown" empty={a.priorityDistribution.every((s) => s.value === 0)}>
          <BarSeries data={a.priorityDistribution} name="Tasks" colorIndex={3} />
        </ChartCard>
      </div>
    </div>
  );
}
