import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { moduleForEntity, humanizeAction, entityNoun } from "@/features/notifications/lib/activity-format";
import { timeAgo } from "@/features/notifications/lib/format";
import { MODULE_LABEL } from "@/features/notifications/lib/constants";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { AreaTrend, BarSeries, HourHeatmap } from "@/features/analytics/components/charts";

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ActivityAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({ preset: firstValue(sp.preset), from: firstValue(sp.from), to: firstValue(sp.to) });
  const data = await analyticsService.activity(range);

  return (
    <div className="space-y-6">
      <h2 className="text-sm font-medium text-muted-foreground">Activity analytics · {range.label}</h2>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Daily activity" description={`Events · ${range.label}`} className="lg:col-span-2" empty={data.daily.every((p) => p.value === 0)}>
          <AreaTrend data={data.daily} name="Events" colorIndex={0} />
        </ChartCard>
        <ChartCard title="Most active modules" empty={data.byModule.length === 0}>
          <BarSeries data={data.byModule} name="Events" colorIndex={3} horizontal />
        </ChartCard>
        <ChartCard title="Peak usage hours" description="Events by hour of day" empty={data.peakHours.every((p) => p.value === 0)}>
          <HourHeatmap data={data.peakHours} />
        </ChartCard>
        <ChartCard title="Recent events" className="lg:col-span-2" empty={data.recent.length === 0}>
          <ul className="divide-y divide-border">
            {data.recent.map((e) => {
              const mod = moduleForEntity(e.entity);
              return (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate text-foreground">
                    <span className="font-medium">{e.user?.name ?? "System"}</span> {humanizeAction(e.action)}{" "}
                    <span className="text-muted-foreground">{entityNoun(e.entity)}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded bg-muted px-1.5 py-0.5">{mod === "OTHER" ? "System" : MODULE_LABEL[mod]}</span>
                    {timeAgo(e.createdAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}
