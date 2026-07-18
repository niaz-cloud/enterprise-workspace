import { KpiGridSkeleton, ChartSkeleton } from "@/features/analytics/components/chart-skeleton";

export default function AnalyticsLoading() {
  return (
    <div className="space-y-6">
      <KpiGridSkeleton count={10} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    </div>
  );
}
