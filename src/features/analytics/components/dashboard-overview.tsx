import Link from "next/link";
import {
  Inbox,
  ClipboardList,
  Newspaper,
  HardDrive,
  Bell,
  Users2,
  Briefcase,
  FolderKanban,
  FileText,
  Image as ImageIcon,
  UserCog,
  ArrowRight,
  Download,
} from "lucide-react";

import { KpiCard } from "@/features/analytics/components/kpi-card";
import { ChartCard } from "@/features/analytics/components/chart-card";
import { AreaTrend } from "@/features/analytics/components/charts";
import { analyticsService } from "@/features/analytics/services/analytics-service";
import { formatBytes } from "@/features/analytics/lib/format";
import type { DateRange } from "@/features/analytics/lib/date-range";
import type { ReportKey } from "@/features/analytics/types";
import { postService } from "@/features/blog/services/post-service";
import { pmAnalyticsService } from "@/features/projects/services/pm-analytics-service";
import { moduleForEntity, humanizeAction, entityNoun } from "@/features/notifications/lib/activity-format";
import { timeAgo } from "@/features/notifications/lib/format";
import { MODULE_LABEL } from "@/features/notifications/lib/constants";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

/* --------------------------------- Header export dropdown -------------------------------- */

const EXPORT_REPORTS: { key: ReportKey; label: string }[] = [
  { key: "executive", label: "Executive" },
  { key: "crm", label: "CRM" },
  { key: "ats", label: "Recruitment (ATS)" },
  { key: "blog", label: "Blog" },
  { key: "cms", label: "CMS" },
  { key: "media", label: "Media" },
  { key: "users", label: "Users" },
  { key: "notifications", label: "Notifications" },
];

export function ExportMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          />
        }
      >
        <Download className="size-4" />
        Export
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {EXPORT_REPORTS.map((r) => (
          <DropdownMenuItem key={r.key} render={<a href={`/api/analytics/reports/${r.key}?format=csv`} />}>
            {r.label} CSV
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ------------------------------------ Zone 1 — KPI strip ---------------------------------- */

export async function KpiStrip({ range }: { range: DateRange }) {
  const [{ kpis }, projectsDash] = await Promise.all([
    analyticsService.landingKpis(range),
    pmAnalyticsService.dashboard(),
  ]);

  const cards = [
    { label: "New Leads", icon: Inbox, kpi: kpis.newLeads, hint: range.label },
    { label: "Open Applications", icon: ClipboardList, kpi: kpis.openApplications, hint: "In pipeline" },
    { label: "Published Posts", icon: Newspaper, kpi: kpis.publishedPosts, hint: "Live articles" },
    {
      label: "Active Projects",
      icon: FolderKanban,
      kpi: { value: projectsDash.kpis.activeProjects, trendPct: null, direction: "flat" as const },
      hint: "In progress",
    },
    { label: "Storage Used", icon: HardDrive, kpi: kpis.storageBytes, format: "bytes" as const, hint: "Media library" },
    { label: "Unread Notifications", icon: Bell, kpi: kpis.unreadNotifications, hint: "Across users" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => (
        <KpiCard key={c.label} icon={c.icon} label={c.label} kpi={c.kpi} format={c.format} hint={c.hint} />
      ))}
    </div>
  );
}

/* ---------------------------- Zone 2 — trend chart + recent activity ---------------------- */

export async function TrendAndActivity({ range }: { range: DateRange }) {
  const { leadGrowth, recent } = await analyticsService.landingTrend(range);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <ChartCard
        title="Lead growth"
        description={`New leads · ${range.label}`}
        className="lg:col-span-2"
        empty={leadGrowth.every((p) => p.value === 0)}
      >
        <AreaTrend data={leadGrowth} name="Leads" colorIndex={0} />
      </ChartCard>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground">Recent activity</h3>
          <Link href="/admin/activity" className="text-xs font-medium text-primary hover:underline">
            View all
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {recent.length === 0 ? (
            <li className="py-6 text-center text-sm text-muted-foreground">No recent activity.</li>
          ) : (
            recent.slice(0, 9).map((e) => {
              const mod = moduleForEntity(e.entity);
              return (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate text-foreground">
                    <span className="font-medium">{e.user?.name ?? "System"}</span> {humanizeAction(e.action)}{" "}
                    <span className="text-muted-foreground">{entityNoun(e.entity)}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded bg-muted px-1.5 py-0.5">
                      {mod === "OTHER" ? "System" : MODULE_LABEL[mod]}
                    </span>
                    {timeAgo(e.createdAt)}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------- Zone 3 — module summary grid ----------------------------- */

function ModuleCard({
  title,
  icon: Icon,
  href,
  stats,
}: {
  title: string;
  icon: typeof Inbox;
  href: string | null;
  stats: { label: string; value: string }[];
}) {
  const body = (
    <>
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" strokeWidth={1.75} />
        </span>
        <h3 className="font-heading text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <dl className="mt-4 flex-1 space-y-2">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-2 text-sm">
            <dt className="text-muted-foreground">{s.label}</dt>
            <dd className="font-medium text-foreground tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      {href ? (
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
          View details
          <ArrowRight className="size-3.5 transition-transform duration-[var(--duration-hover)] group-hover:translate-x-0.5" />
        </span>
      ) : (
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
          No dedicated view yet
        </span>
      )}
    </>
  );

  if (!href) {
    return <div className="flex flex-col rounded-xl border border-border bg-card p-5">{body}</div>;
  }

  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors duration-[var(--duration-hover)] hover:border-primary/30"
    >
      {body}
    </Link>
  );
}

export async function ModuleGrid({ range }: { range: DateRange }) {
  const [m, blogDash, projectsDash] = await Promise.all([
    analyticsService.landingModules(range),
    postService.dashboard(),
    pmAnalyticsService.dashboard(),
  ]);

  const cards = [
    {
      title: "CRM",
      icon: Users2,
      href: "/admin/leads",
      stats: [
        { label: "New leads", value: String(m.newLeads) },
        { label: "Conversion", value: `${m.conversion.rate}%` },
        { label: "Unassigned", value: String(m.unassignedLeads) },
      ],
    },
    {
      title: "Recruitment",
      icon: Briefcase,
      href: "/admin/applications",
      stats: [
        { label: "Open jobs", value: String(m.openJobs) },
        { label: "New applications", value: String(m.newApplications) },
        { label: "Interviews upcoming", value: String(m.interviewsUpcoming) },
      ],
    },
    {
      title: "Blog",
      icon: Newspaper,
      href: "/admin/blog",
      stats: [
        { label: "Published", value: String(blogDash.published) },
        { label: "Drafts", value: String(blogDash.drafts) },
        { label: "Total posts", value: String(blogDash.total) },
      ],
    },
    {
      title: "Projects",
      icon: FolderKanban,
      href: "/admin/projects",
      stats: [
        { label: "Active", value: String(projectsDash.kpis.activeProjects) },
        { label: "Completed", value: String(projectsDash.kpis.completedProjects) },
        { label: "At risk", value: String(projectsDash.kpis.atRisk) },
      ],
    },
    {
      title: "CMS",
      icon: FileText,
      href: "/admin/cms",
      stats: (() => {
        const byStatus = (s: string) => m.cmsStatus.find((x) => x.name === s)?.value ?? 0;
        return [
          { label: "Published", value: String(byStatus("PUBLISHED")) },
          { label: "Draft", value: String(byStatus("DRAFT")) },
          { label: "Archived", value: String(byStatus("ARCHIVED")) },
        ];
      })(),
    },
    {
      title: "Media",
      icon: ImageIcon,
      href: "/admin/media",
      stats: [
        { label: "Total assets", value: String(m.mediaTotals.total) },
        { label: "Storage used", value: formatBytes(m.mediaTotals.storageBytes) },
        { label: "Unused", value: String(m.mediaTotals.unused) },
      ],
    },
    {
      title: "Users",
      icon: UserCog,
      // No dedicated user-management view exists yet — render as a
      // non-clickable summary instead of a link to a route that 404s.
      href: null,
      stats: [
        { label: "Total", value: String(m.userTotals.total) },
        { label: "Active", value: String(m.userTotals.active) },
      ],
    },
    {
      title: "Notifications",
      icon: Bell,
      href: "/admin/notifications",
      stats: [
        { label: "Sent", value: String(m.notifTotals.sent) },
        { label: "Unread", value: String(m.notifTotals.unread) },
        { label: "Read rate", value: `${m.notifTotals.readRate}%` },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <ModuleCard key={c.title} title={c.title} icon={c.icon} href={c.href} stats={c.stats} />
      ))}
    </div>
  );
}
