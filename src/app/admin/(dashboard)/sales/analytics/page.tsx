import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { AreaTrend, DonutChart, FunnelBars, BarSeries, RankingList } from "@/features/analytics/components/charts";
import { salesAnalyticsService } from "@/features/sales/services/sales-analytics-service";

export const metadata: Metadata = { title: "Sales Analytics", robots: { index: false, follow: false } };

export default async function SalesAnalyticsPage() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");

  const a = await salesAnalyticsService.analytics();
  const noRevenue = a.revenueTrend.every((p) => p.value === 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Sales analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">Revenue, conversion and pipeline insights.</p>
      </div>

      <ChartCard title="Revenue trend" description="Won revenue over the last 12 months" empty={noRevenue}>
        <AreaTrend data={a.revenueTrend} name="Revenue" />
      </ChartCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Pipeline distribution" description="Deal value by stage" empty={a.pipelineDistribution.every((d) => d.value === 0)}>
          <FunnelBars data={a.pipelineDistribution} />
        </ChartCard>
        <ChartCard title="Lead sources" description="Deals by acquisition source" empty={a.leadSources.length === 0}>
          <DonutChart data={a.leadSources} donut />
        </ChartCard>
        <ChartCard title="Revenue by industry" description="Won value per industry" empty={a.industryBreakdown.length === 0}>
          <BarSeries data={a.industryBreakdown} name="Value" horizontal />
        </ChartCard>
        <ChartCard title="Top performers" description="Won revenue by owner" empty={a.salesPerformance.length === 0}>
          <RankingList data={a.salesPerformance} />
        </ChartCard>
        {a.lossReasons.length > 0 && (
          <ChartCard title="Loss reasons" description="Why deals were lost" className="lg:col-span-2">
            <BarSeries data={a.lossReasons} name="Deals" horizontal />
          </ChartCard>
        )}
      </div>
    </div>
  );
}
