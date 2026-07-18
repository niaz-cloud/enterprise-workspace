import { Users, UserCheck } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, DonutChart, RankingList } from "@/features/analytics/components/charts";

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function UserAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({ preset: firstValue(sp.preset), from: firstValue(sp.from), to: firstValue(sp.to) });
  const data = await analyticsService.users(range);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">User analytics</h2>
        <ReportButtons reportKey="users" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Metric icon={Users} label="Total Users" value={data.totals.total} hint="All accounts" />
        <Metric icon={UserCheck} label="Active Users" value={data.totals.active} hint="Enabled" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Login timeline" description={`Recent sign-ins · ${range.label}`} className="lg:col-span-2" empty={data.timeline.every((p) => p.value === 0)}>
          <AreaTrend data={data.timeline} name="Logins" colorIndex={2} />
        </ChartCard>
        <ChartCard title="Role distribution" empty={data.roles.length === 0}>
          <DonutChart data={data.roles} />
        </ChartCard>
        <ChartCard title="Most active users" description="By logged activity" empty={data.mostActive.length === 0}>
          <RankingList data={data.mostActive} unit="events" />
        </ChartCard>
      </div>
    </div>
  );
}
