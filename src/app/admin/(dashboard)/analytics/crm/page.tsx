import { Inbox, Trophy, XCircle, Percent } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, DonutChart, BarSeries, FunnelBars, RankingList } from "@/features/analytics/components/charts";

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CrmAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({ preset: firstValue(sp.preset), from: firstValue(sp.from), to: firstValue(sp.to) });
  const data = await analyticsService.crm(range);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">CRM analytics</h2>
        <ReportButtons reportKey="crm" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric icon={Inbox} label="Total Leads" value={data.conversion.total} hint="All time" />
        <Metric icon={Trophy} label="Won" value={data.conversion.won} hint="Closed won" />
        <Metric icon={XCircle} label="Lost" value={data.conversion.lost} hint="Closed lost" />
        <Metric icon={Percent} label="Conversion Rate" value={data.conversion.rate} format="percent" hint="Won ÷ total" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Lead growth" description={`New leads · ${range.label}`} className="lg:col-span-2" empty={data.growth.every((p) => p.value === 0)}>
          <AreaTrend data={data.growth} name="Leads" colorIndex={0} />
        </ChartCard>
        <ChartCard title="Lead sources" empty={data.sources.length === 0}>
          <DonutChart data={data.sources} />
        </ChartCard>
        <ChartCard title="Pipeline status" empty={data.pipeline.every((p) => p.value === 0)}>
          <BarSeries data={data.pipeline} name="Leads" colorIndex={3} />
        </ChartCard>
        <ChartCard title="Sales funnel" description="Stage-by-stage conversion" empty={data.funnel.every((p) => p.value === 0)}>
          <FunnelBars data={data.funnel} />
        </ChartCard>
        <ChartCard title="Top sales representatives" description="By assigned leads" empty={data.topReps.length === 0}>
          <RankingList data={data.topReps} unit="leads" />
        </ChartCard>
      </div>
    </div>
  );
}
