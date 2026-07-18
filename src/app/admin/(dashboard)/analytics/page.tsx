import {
  Inbox,
  Users,
  Trophy,
  Briefcase,
  FolderOpen,
  ClipboardList,
  CalendarClock,
  UserCheck,
  Newspaper,
  FileText,
  Image as ImageIcon,
  Bell,
  UserCog,
  LogIn,
  HardDrive,
} from "lucide-react";

import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { KpiCard } from "@/features/analytics/components/kpi-card";
import type { FormatKind } from "@/features/analytics/components/count-up";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, BarSeries } from "@/features/analytics/components/charts";
import type { Kpi } from "@/features/analytics/types";

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ExecutiveAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({
    preset: firstValue(sp.preset),
    from: firstValue(sp.from),
    to: firstValue(sp.to),
  });

  const data = await analyticsService.executive(range);
  const k = data.kpis;
  const storageKpi: Kpi = { value: data.storageBytes, trendPct: null, direction: "flat" };

  const cards: { label: string; icon: typeof Inbox; kpi: Kpi; format?: FormatKind; hint?: string }[] = [
    { label: "Total Leads", icon: Inbox, kpi: k.totalLeads },
    { label: "Active Leads", icon: Users, kpi: k.activeLeads, hint: "Open pipeline" },
    { label: "Converted Leads", icon: Trophy, kpi: k.convertedLeads, hint: "Won deals" },
    { label: "Total Jobs", icon: Briefcase, kpi: k.totalJobs, hint: "All time" },
    { label: "Active Jobs", icon: FolderOpen, kpi: k.activeJobs, hint: "Published & open" },
    { label: "Applications", icon: ClipboardList, kpi: k.totalApplications },
    { label: "Interviews", icon: CalendarClock, kpi: k.interviewsScheduled, hint: "Scheduled" },
    { label: "Hired", icon: UserCheck, kpi: k.hiredCandidates, hint: "All time" },
    { label: "Blog Posts", icon: Newspaper, kpi: k.blogPosts, hint: "Published" },
    { label: "CMS Pages", icon: FileText, kpi: k.cmsPages, hint: "Published" },
    { label: "Media Assets", icon: ImageIcon, kpi: k.mediaAssets, hint: "In library" },
    { label: "Notifications Today", icon: Bell, kpi: k.notificationsToday, hint: "Sent today" },
    { label: "Active Users", icon: UserCog, kpi: k.activeUsers, hint: "Enabled accounts" },
    { label: "Logins", icon: LogIn, kpi: k.loginCount, hint: "In selected range" },
    { label: "Storage Used", icon: HardDrive, kpi: storageKpi, format: "bytes", hint: "Media library" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">
          {range.label} · executive overview
        </h2>
        <ReportButtons reportKey="executive" />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <KpiCard key={c.label} icon={c.icon} label={c.label} kpi={c.kpi} format={c.format} hint={c.hint} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Lead growth" description={`New leads · ${range.label}`} empty={data.leadGrowth.every((p) => p.value === 0)}>
          <AreaTrend data={data.leadGrowth} name="Leads" colorIndex={0} />
        </ChartCard>
        <ChartCard title="Platform activity" description={`Events logged · ${range.label}`} empty={data.activityDaily.every((p) => p.value === 0)}>
          <BarSeries data={data.activityDaily} name="Events" colorIndex={2} />
        </ChartCard>
      </div>
    </div>
  );
}
