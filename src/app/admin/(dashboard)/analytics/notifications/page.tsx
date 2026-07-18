import { Send, MailOpen, BellOff, Users } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { DonutChart, BarSeries } from "@/features/analytics/components/charts";

export default async function NotificationAnalyticsPage() {
  const data = await analyticsService.notifications();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">Notification analytics</h2>
        <ReportButtons reportKey="notifications" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric icon={Send} label="Notifications Sent" value={data.totals.sent} hint="All time" />
        <Metric icon={MailOpen} label="Read Rate" value={data.totals.readRate} format="percent" hint="Of all deliveries" />
        <Metric icon={BellOff} label="Unread" value={data.totals.unread} hint="Across users" />
        <Metric icon={Users} label="Deliveries" value={data.totals.deliveries} hint="Recipient rows" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Notification categories" description="By module" empty={data.categories.every((p) => p.value === 0)}>
          <DonutChart data={data.categories} />
        </ChartCard>
        <ChartCard title="Priority distribution" empty={data.priorities.every((p) => p.value === 0)}>
          <BarSeries data={data.priorities} name="Notifications" colorIndex={4} />
        </ChartCard>
      </div>
    </div>
  );
}
