import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TrendingUp, DollarSign, Trophy, Target, Gauge, Timer, Layers, Percent } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/admin/stat-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { AreaTrend } from "@/features/analytics/components/charts";
import { salesAnalyticsService } from "@/features/sales/services/sales-analytics-service";
import { formatMoneyCompact } from "@/features/sales/lib/format";

export const metadata: Metadata = { title: "Sales Dashboard", robots: { index: false, follow: false } };

export default async function SalesDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_SALES);

  const d = await salesAnalyticsService.dashboard();

  const cards = [
    { icon: Layers, label: "Pipeline Value", value: formatMoneyCompact(d.pipelineValue), hint: "Open deals" },
    { icon: TrendingUp, label: "Weighted Forecast", value: formatMoneyCompact(d.expectedRevenue), hint: "Probability-adjusted" },
    { icon: DollarSign, label: "Closed Revenue", value: formatMoneyCompact(d.closedRevenue), hint: "Won deals" },
    { icon: Trophy, label: "Deals Won", value: String(d.dealsWon) },
    { icon: Target, label: "Deals Lost", value: String(d.dealsLost) },
    { icon: Percent, label: "Conversion", value: `${d.conversionRate}%`, hint: "Won / closed" },
    { icon: Gauge, label: "Avg Deal Size", value: formatMoneyCompact(d.avgDealSize) },
    { icon: Timer, label: "Avg Sales Cycle", value: `${d.avgSalesCycle}d` },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Sales</h1>
          <p className="mt-1 text-sm text-muted-foreground">Executive view of pipeline, revenue and forecast.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/admin/sales/pipeline" />} nativeButton={false}>Pipeline</Button>
          {canManage && (
            <Button render={<Link href="/admin/sales/opportunities/new" />} nativeButton={false}>New deal</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.label} icon={c.icon} label={c.label} value={c.value} hint={c.hint} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Won revenue" description="Closed revenue over the last 12 months" className="lg:col-span-2" empty={d.monthlyRevenue.every((p) => p.value === 0)}>
          <AreaTrend data={d.monthlyRevenue} name="Revenue" />
        </ChartCard>
        <div className="space-y-4">
          <StatCard icon={TrendingUp} label="Sales Velocity" value={formatMoneyCompact(d.salesVelocity)} hint="Revenue / day" />
          <StatCard icon={Layers} label="Total Deals" value={String(d.totalDeals)} hint="All time" />
          <div className="rounded-xl border border-border bg-card p-5 text-sm">
            <p className="font-medium text-foreground">Quick links</p>
            <div className="mt-3 flex flex-col gap-2 text-primary">
              <Link href="/admin/sales/opportunities" className="hover:underline">All opportunities →</Link>
              <Link href="/admin/sales/proposals" className="hover:underline">Proposals →</Link>
              <Link href="/admin/sales/contracts" className="hover:underline">Contracts →</Link>
              <Link href="/admin/sales/analytics" className="hover:underline">Sales analytics →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
