import { Image as ImageIcon, HardDrive, CircleSlash } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { formatBytes } from "@/features/analytics/lib/format";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { BarSeries, DonutChart, RankingList } from "@/features/analytics/components/charts";

export default async function MediaAnalyticsPage() {
  const data = await analyticsService.media();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">Media analytics</h2>
        <ReportButtons reportKey="media" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Metric icon={ImageIcon} label="Total Assets" value={data.totals.total} hint="In library" />
        <Metric icon={HardDrive} label="Storage Used" value={data.totals.storageBytes} format="bytes" hint="All assets" />
        <Metric icon={CircleSlash} label="Unused Assets" value={data.totals.unused} hint="No references" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="File type distribution" empty={data.types.every((p) => p.value === 0)}>
          <DonutChart data={data.types} />
        </ChartCard>
        <ChartCard title="Uploads per month" empty={data.uploads.every((p) => p.value === 0)}>
          <BarSeries data={data.uploads} name="Uploads" colorIndex={2} />
        </ChartCard>
        <ChartCard title="Largest files" empty={data.largest.length === 0}>
          <ul className="divide-y divide-border">
            {data.largest.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="truncate text-foreground">{f.originalName}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(f.size)}</span>
              </li>
            ))}
          </ul>
        </ChartCard>
        <ChartCard title="Most used assets" description="By reference count" empty={data.mostUsed.length === 0}>
          <RankingList data={data.mostUsed} unit="uses" />
        </ChartCard>
      </div>
    </div>
  );
}
