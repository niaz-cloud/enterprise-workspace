import Link from "next/link";
import { CheckCircle2, PenLine, Archive } from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { Metric } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, StackedBars, RankingList } from "@/features/analytics/components/charts";

export default async function CmsAnalyticsPage() {
  const data = await analyticsService.cms();
  const byStatus = (s: string) => data.status.find((x) => x.name === s)?.value ?? 0;
  const published = byStatus("PUBLISHED");
  const draft = byStatus("DRAFT");
  const archived = byStatus("ARCHIVED");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">CMS analytics</h2>
        <ReportButtons reportKey="cms" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Metric icon={CheckCircle2} label="Published Pages" value={published} hint="Live" />
        <Metric icon={PenLine} label="Draft Pages" value={draft} hint="In progress" />
        <Metric icon={Archive} label="Archived" value={archived} hint="Retired" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Content growth" description="Pages created per month" empty={data.growth.every((p) => p.value === 0)}>
          <AreaTrend data={data.growth} name="Pages" colorIndex={0} />
        </ChartCard>
        <ChartCard title="Content status" description="Composition by status" empty={published + draft + archived === 0}>
          <StackedBars
            data={[{ label: "Pages", PUBLISHED: published, DRAFT: draft, ARCHIVED: archived }]}
            series={[
              { key: "PUBLISHED", name: "Published", colorIndex: 1 },
              { key: "DRAFT", name: "Draft", colorIndex: 4 },
              { key: "ARCHIVED", name: "Archived", colorIndex: 0 },
            ]}
            height={200}
          />
        </ChartCard>
        <ChartCard title="Most edited pages" description="By update activity" empty={data.mostEdited.length === 0}>
          <RankingList data={data.mostEdited} unit="edits" />
        </ChartCard>
        <ChartCard title="Recently updated" empty={data.recentlyUpdated.length === 0}>
          <ul className="divide-y divide-border">
            {data.recentlyUpdated.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <Link href={`/admin/cms/pages/${p.id}`} className="truncate text-foreground hover:text-primary">
                  {p.title}
                </Link>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}
