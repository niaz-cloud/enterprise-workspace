import type { Metadata } from "next";
import Link from "next/link";
import {
  Inbox,
  PhoneCall,
  CalendarCheck2,
  Trophy,
  XCircle,
  Percent,
  Activity,
  ArrowRight,
  FolderOpen,
  Briefcase,
  ClipboardList,
  Clock,
  CalendarClock,
  Send,
  UserCheck,
  UserX,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { StatCard } from "@/components/admin/stat-card";
import { leadService } from "@/features/leads/services/lead-service";
import { LeadStatusBadge } from "@/features/leads/components/lead-status-badge";
import { describeActivity } from "@/features/leads/lib/activity-format";
import { formatDate, relativeTime } from "@/features/leads/lib/format";
import { applicationService } from "@/features/careers/services/application-service";
import { ApplicationStatusBadge } from "@/features/careers/components/application-status-badge";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const [user, leadData, careerData] = await Promise.all([
    getCurrentUser(),
    leadService.getDashboardData(),
    applicationService.getCareerDashboard(),
  ]);
  const { metrics, recentLeads, recentActivities } = leadData;
  const { metrics: career, recentApplications } = careerData;

  const cards = [
    { icon: Inbox, label: "New Leads", value: String(metrics.newLeads) },
    { icon: PhoneCall, label: "Contacted", value: String(metrics.contacted) },
    { icon: CalendarCheck2, label: "Meetings", value: String(metrics.meetings) },
    { icon: Trophy, label: "Won Deals", value: String(metrics.won) },
    { icon: XCircle, label: "Lost Deals", value: String(metrics.lost) },
    {
      icon: Percent,
      label: "Conversion Rate",
      value: `${metrics.conversionRate}%`,
      hint: "Won ÷ total leads",
    },
  ];

  const careerCards = [
    { icon: FolderOpen, label: "Open Jobs", value: String(career.openJobs) },
    { icon: Briefcase, label: "Published Jobs", value: String(career.publishedJobs) },
    { icon: ClipboardList, label: "Applications", value: String(career.totalApplications) },
    { icon: Clock, label: "Pending Review", value: String(career.pendingReview) },
    { icon: CalendarClock, label: "Interviews", value: String(career.interviewScheduled) },
    { icon: Send, label: "Offers", value: String(career.offers) },
    { icon: UserCheck, label: "Hired", value: String(career.hired) },
    { icon: UserX, label: "Rejected", value: String(career.rejected) },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Live overview of your lead pipeline across {metrics.total}{" "}
          {metrics.total === 1 ? "active lead" : "active leads"}.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent leads */}
        <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">
                Recent Leads
              </h2>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
              No leads yet. Submissions from the contact form appear here.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentLeads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-muted/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {lead.companyName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {lead.fullName} · {formatDate(lead.createdAt)}
                      </p>
                    </div>
                    <LeadStatusBadge status={lead.status} archived={lead.isArchived} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Latest activities */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Activity className="size-4.5 text-primary" strokeWidth={1.75} />
            <h2 className="font-heading text-base font-semibold text-foreground">
              Latest Activities
            </h2>
          </div>

          {recentActivities.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-border py-12 text-center text-xs text-muted-foreground">
              Activity from leads and admins will appear here.
            </div>
          ) : (
            <ol className="mt-5 space-y-4">
              {recentActivities.map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary/60" />
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">
                      {describeActivity(a.action, a.metadata)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.user?.name ?? "System"} · {relativeTime(a.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Careers */}
      <div className="mt-12 flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold text-foreground">Careers</h2>
        <Link
          href="/admin/jobs"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Manage jobs
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-8">
        {careerCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="size-4.5 text-primary" strokeWidth={1.75} />
            <h2 className="font-heading text-base font-semibold text-foreground">
              Recent Applications
            </h2>
          </div>
          <Link
            href="/admin/applications"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            No applications yet. Submissions from the careers page appear here.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {recentApplications.map((app) => (
              <li key={app.id}>
                <Link
                  href={`/admin/applications/${app.id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {app.firstName} {app.lastName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {app.job.title} · {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={app.status} archived={app.isArchived} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
