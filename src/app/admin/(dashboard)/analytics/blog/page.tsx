import { Eye, Newspaper, CheckCircle2, Clock } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, BarSeries, DonutChart, RankingList } from "@/features/analytics/components/charts";

export default async function BlogAnalyticsPage() {
  const data = await analyticsService.blog();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">Knowledge Center analytics</h2>
        <ReportButtons reportKey="blog" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric icon={Eye} label="Total Views" value={data.totals.totalViews} hint="All articles" />
        <Metric icon={CheckCircle2} label="Published" value={data.totals.published} hint="Live articles" />
        <Metric icon={Newspaper} label="Total Posts" value={data.totals.posts} hint="Incl. drafts" />
        <Metric icon={Clock} label="Avg. reading" value={data.readingTime.reduce((a, b) => a + b.value, 0)} hint="Articles counted" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Monthly views" className="lg:col-span-2" empty={data.viewsPerMonth.every((p) => p.value === 0)}>
          <AreaTrend data={data.viewsPerMonth} name="Views" colorIndex={2} />
        </ChartCard>
        <ChartCard title="Most viewed articles" empty={data.mostViewed.length === 0}>
          <RankingList data={data.mostViewed} unit="views" />
        </ChartCard>
        <ChartCard title="Category performance" description="Posts per category" empty={data.categories.length === 0}>
          <BarSeries data={data.categories} name="Posts" colorIndex={3} horizontal />
        </ChartCard>
        <ChartCard title="Author performance" description="Posts per author" empty={data.authors.length === 0}>
          <RankingList data={data.authors} unit="posts" />
        </ChartCard>
        <ChartCard title="Reading time distribution" empty={data.readingTime.every((p) => p.value === 0)}>
          <DonutChart data={data.readingTime} />
        </ChartCard>
        <ChartCard title="Publishing frequency" description="Articles published per month" className="lg:col-span-2" empty={data.publishing.every((p) => p.value === 0)}>
          <BarSeries data={data.publishing} name="Published" colorIndex={1} />
        </ChartCard>
      </div>
    </div>
  );
}
