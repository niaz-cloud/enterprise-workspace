import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users2,
  Briefcase,
  Newspaper,
  FileText,
  Image as ImageIcon,
  UserCog,
  Bell,
  Activity,
} from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { DateRangePicker } from "@/features/analytics/components/date-range-picker";
import {
  ExecutiveSection,
  CrmSection,
  AtsSection,
  BlogSection,
  CmsSection,
  MediaSection,
  UsersSection,
  NotificationsSection,
  ActivitySection,
  ReportButtons,
} from "@/features/analytics/components/dashboard-sections";
import type { ReportKey } from "@/features/analytics/types";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

const SECTIONS: { id: string; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "crm", label: "CRM" },
  { id: "recruitment", label: "Recruitment" },
  { id: "knowledge", label: "Knowledge" },
  { id: "cms", label: "CMS" },
  { id: "media", label: "Media" },
  { id: "users", label: "Users" },
  { id: "notifications", label: "Notifications" },
  { id: "activity", label: "Activity" },
];

function SectionBlock({
  id,
  icon: Icon,
  title,
  description,
  reportKey,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description?: string;
  reportKey?: ReportKey;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4.5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">{title}</h2>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
        </div>
        {reportKey ? <ReportButtons reportKey={reportKey} /> : null}
      </div>
      {children}
    </section>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({ preset: firstValue(sp.preset), from: firstValue(sp.from), to: firstValue(sp.to) });

  // This page aggregates revenue, pipeline, and account data from every module.
  // Delivery roles reach /admin as their landing page but must not see it, so
  // the gate degrades to a greeting rather than redirecting (a redirect here
  // would loop) — and it runs before the queries, not after.
  const { user, authorized } = await checkPermission(PERMISSIONS.VIEW_ANALYTICS);
  if (!authorized) {
    return (
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a module from the sidebar to get started.
          </p>
        </div>
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Company-wide reporting isn&apos;t available for your role.
          </p>
        </div>
      </div>
    );
  }

  // Reuse the existing analytics aggregation layer — one concurrent batch, no
  // new queries, no recomputation. The same service methods that powered the
  // former Analytics pages now feed the single executive Dashboard.
  const [executive, crm, ats, blog, cms, media, users, notifications, activity] = await Promise.all([
    analyticsService.executive(range),
    analyticsService.crm(range),
    analyticsService.ats(),
    analyticsService.blog(),
    analyticsService.cms(),
    analyticsService.media(),
    analyticsService.users(range),
    analyticsService.notifications(),
    analyticsService.activity(range),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Executive Dashboard · {siteConfig.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Business intelligence across every module · {range.label}.
          </p>
        </div>
        <DateRangePicker />
      </div>

      {/* In-page section navigation (anchors — no extra requests) */}
      <nav className="sticky top-0 z-10 -mx-2 flex gap-1 overflow-x-auto border-b border-border bg-background/85 px-2 py-2 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="whitespace-nowrap rounded-full border border-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
          >
            {s.label}
          </a>
        ))}
      </nav>

      <SectionBlock id="overview" icon={LayoutDashboard} title="Executive Overview" description={`Company-wide KPIs · ${range.label}`} reportKey="executive">
        <ExecutiveSection data={executive} range={range} />
      </SectionBlock>

      <SectionBlock id="crm" icon={Users2} title="CRM & Sales" description="Lead pipeline, conversion and sales funnel" reportKey="crm">
        <CrmSection data={crm} range={range} />
      </SectionBlock>

      <SectionBlock id="recruitment" icon={Briefcase} title="Recruitment (ATS)" description="Hiring funnel and application flow" reportKey="ats">
        <AtsSection data={ats} />
      </SectionBlock>

      <SectionBlock id="knowledge" icon={Newspaper} title="Knowledge Center" description="Blog reach, authors and publishing" reportKey="blog">
        <BlogSection data={blog} />
      </SectionBlock>

      <SectionBlock id="cms" icon={FileText} title="CMS" description="Content status and editing activity" reportKey="cms">
        <CmsSection data={cms} />
      </SectionBlock>

      <SectionBlock id="media" icon={ImageIcon} title="Media Library" description="Storage, file types and usage" reportKey="media">
        <MediaSection data={media} />
      </SectionBlock>

      <SectionBlock id="users" icon={UserCog} title="Team & Users" description={`Accounts, roles and sign-ins · ${range.label}`} reportKey="users">
        <UsersSection data={users} range={range} />
      </SectionBlock>

      <SectionBlock id="notifications" icon={Bell} title="Notifications" description="Delivery, read rate and categories" reportKey="notifications">
        <NotificationsSection data={notifications} />
      </SectionBlock>

      <SectionBlock id="activity" icon={Activity} title="Activity" description={`Platform events and peak usage · ${range.label}`}>
        <ActivitySection data={activity} range={range} />
      </SectionBlock>
    </div>
  );
}
