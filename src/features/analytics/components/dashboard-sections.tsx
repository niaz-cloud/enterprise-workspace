import Link from "next/link";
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
  XCircle,
  Percent,
  CheckCircle2,
  Eye,
  Clock,
  PenLine,
  Archive,
  CircleSlash,
  Send,
  MailOpen,
  BellOff,
} from "lucide-react";

import { KpiCard, Metric } from "@/features/analytics/components/kpi-card";
import type { FormatKind } from "@/features/analytics/components/count-up";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { ReportButtons } from "@/features/analytics/components/report-buttons";
import { AreaTrend, BarSeries, DonutChart, FunnelBars, RankingList, StackedBars, HourHeatmap } from "@/features/analytics/components/charts";
import { formatBytes } from "@/features/analytics/lib/format";
import type { DateRange } from "@/features/analytics/lib/date-range";
import type { Kpi } from "@/features/analytics/types";
import type { analyticsService } from "@/features/analytics/services/analytics-service";
import { moduleForEntity, humanizeAction, entityNoun } from "@/features/notifications/lib/activity-format";
import { timeAgo } from "@/features/notifications/lib/format";
import { MODULE_LABEL } from "@/features/notifications/lib/constants";

/* Data shapes are inferred straight from the existing service — no new types. */
type ExecutiveData = Awaited<ReturnType<typeof analyticsService.executive>>;
type CrmData = Awaited<ReturnType<typeof analyticsService.crm>>;
type AtsData = Awaited<ReturnType<typeof analyticsService.ats>>;
type BlogData = Awaited<ReturnType<typeof analyticsService.blog>>;
type CmsData = Awaited<ReturnType<typeof analyticsService.cms>>;
type MediaData = Awaited<ReturnType<typeof analyticsService.media>>;
type UsersData = Awaited<ReturnType<typeof analyticsService.users>>;
type NotificationsData = Awaited<ReturnType<typeof analyticsService.notifications>>;
type ActivityData = Awaited<ReturnType<typeof analyticsService.activity>>;

/* ------------------------------ Executive ---------------------------- */
export function ExecutiveSection({ data, range }: { data: ExecutiveData; range: DateRange }) {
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
    <div className="space-y-5">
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

/* --------------------------------- CRM ------------------------------- */
export function CrmSection({ data, range }: { data: CrmData; range: DateRange }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Metric icon={Inbox} label="Total Leads" value={data.conversion.total} hint="All time" />
        <Metric icon={Trophy} label="Won" value={data.conversion.won} hint="Closed won" />
        <Metric icon={XCircle} label="Lost" value={data.conversion.lost} hint="Closed lost" />
        <Metric icon={Percent} label="Conversion Rate" value={data.conversion.rate} format="percent" hint="Won ÷ total" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Lead growth" description={`New leads · ${range.label}`} className="lg:col-span-2" empty={data.growth.every((p) => p.value === 0)}>
          <AreaTrend data={data.growth} name="Leads" colorIndex={0} />
        </ChartCard>
        <ChartCard title="Lead sources" empty={data.sources.length === 0}>
          <DonutChart data={data.sources} />
        </ChartCard>
        <ChartCard title="Pipeline status" empty={data.pipeline.every((p) => p.value === 0)}>
          <BarSeries data={data.pipeline} name="Leads" colorIndex={3} />
        </ChartCard>
        <ChartCard title="Sales funnel" description="Stage-by-stage conversion" empty={data.funnel.every((p) => p.value === 0)}>
          <FunnelBars data={data.funnel} />
        </ChartCard>
        <ChartCard title="Top sales representatives" description="By assigned leads" empty={data.topReps.length === 0}>
          <RankingList data={data.topReps} unit="leads" />
        </ChartCard>
      </div>
    </div>
  );
}

/* -------------------------------- ATS -------------------------------- */
export function AtsSection({ data }: { data: AtsData }) {
  return (
    <div className="space-y-5">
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

/* ------------------------- Knowledge Center -------------------------- */
export function BlogSection({ data }: { data: BlogData }) {
  return (
    <div className="space-y-5">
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

/* -------------------------------- CMS -------------------------------- */
export function CmsSection({ data }: { data: CmsData }) {
  const byStatus = (s: string) => data.status.find((x) => x.name === s)?.value ?? 0;
  const published = byStatus("PUBLISHED");
  const draft = byStatus("DRAFT");
  const archived = byStatus("ARCHIVED");

  return (
    <div className="space-y-5">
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

/* ------------------------------- Media ------------------------------- */
export function MediaSection({ data }: { data: MediaData }) {
  return (
    <div className="space-y-5">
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

/* ------------------------------- Users ------------------------------- */
export function UsersSection({ data, range }: { data: UsersData; range: DateRange }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Metric icon={Users} label="Total Users" value={data.totals.total} hint="All accounts" />
        <Metric icon={UserCheck} label="Active Users" value={data.totals.active} hint="Enabled" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Login timeline" description={`Recent sign-ins · ${range.label}`} className="lg:col-span-2" empty={data.timeline.every((p) => p.value === 0)}>
          <AreaTrend data={data.timeline} name="Logins" colorIndex={2} />
        </ChartCard>
        <ChartCard title="Role distribution" empty={data.roles.length === 0}>
          <DonutChart data={data.roles} />
        </ChartCard>
        <ChartCard title="Most active users" description="By logged activity" empty={data.mostActive.length === 0}>
          <RankingList data={data.mostActive} unit="events" />
        </ChartCard>
      </div>
    </div>
  );
}

/* --------------------------- Notifications --------------------------- */
export function NotificationsSection({ data }: { data: NotificationsData }) {
  return (
    <div className="space-y-5">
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

/* ------------------------------ Activity ----------------------------- */
export function ActivitySection({ data, range }: { data: ActivityData; range: DateRange }) {
  return (
    <div className="space-y-5">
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

/* Re-export ReportButtons so the dashboard can add per-section CSV export. */
export { ReportButtons };
