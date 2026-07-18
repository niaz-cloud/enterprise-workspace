import { FolderOpen, CheckCircle2, CalendarClock, Percent } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, BarSeries, FunnelBars } from "@/features/analytics/components/charts";

export default async function AtsAnalyticsPage() {
  const data = await analyticsService.ats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">Recruitment analytics</h2>
        <ReportButtons reportKey="ats" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric icon={FolderOpen} label="Open Positions" value={data.rates.openPositions} hint="Published & open" />
        <Metric icon={CheckCircle2} label="Jobs Filled" value={data.rates.jobsFilled} hint="Closed roles" />
        <Metric icon={CalendarClock} label="Interview Success" value={data.rates.interviewSuccessRate} format="percent" hint="Advanced to offer" />
        <Metric icon={Percent} label="Offer Acceptance" value={data.rates.offerAcceptanceRate} format="percent" hint="Hired ÷ offers" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Applications per month" className="lg:col-span-2" empty={data.perMonth.every((p) => p.value === 0)}>
          <AreaTrend data={data.perMonth} name="Applications" colorIndex={2} />
        </ChartCard>
        <ChartCard title="Hiring funnel" description="Applied → hired" empty={data.funnel.every((p) => p.value === 0)}>
          <FunnelBars data={data.funnel} />
        </ChartCard>
        <ChartCard title="Applications per job" description="Top roles" empty={data.perJob.length === 0}>
          <BarSeries data={data.perJob} name="Applications" colorIndex={0} horizontal />
        </ChartCard>
      </div>
    </div>
  );
}
