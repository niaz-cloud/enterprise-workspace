import { db } from "@/lib/db";
import type { SeriesPoint, NameValue } from "@/features/analytics/types";

type Range = { from: Date; to: Date };

/* --------------------------- bucketing helpers --------------------------- */

const MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "short" });
const DAY_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Bucket dates into the last N calendar months (oldest → newest). */
function bucketByMonth(dates: Date[], months = 12): SeriesPoint[] {
  const now = new Date();
  const order: { key: string; label: string }[] = [];
  const index = new Map<string, number>();
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    index.set(key, order.length);
    order.push({ key, label: MONTH_FMT.format(d) });
  }
  const counts = new Array(order.length).fill(0);
  for (const date of dates) {
    const idx = index.get(monthKey(new Date(date)));
    if (idx !== undefined) counts[idx] += 1;
  }
  return order.map((o, i) => ({ label: o.label, value: counts[i] }));
}

/** Bucket dates into each day within a range. */
function bucketByDay(dates: Date[], range: Range): SeriesPoint[] {
  const start = new Date(range.from);
  start.setHours(0, 0, 0, 0);
  const days = Math.max(1, Math.round((range.to.getTime() - start.getTime()) / 86_400_000) + 1);
  const order: { key: string; label: string }[] = [];
  const index = new Map<string, number>();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(start.getTime() + i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    index.set(key, i);
    order.push({ key, label: DAY_FMT.format(d) });
  }
  const counts = new Array(order.length).fill(0);
  for (const date of dates) {
    const idx = index.get(new Date(date).toISOString().slice(0, 10));
    if (idx !== undefined) counts[idx] += 1;
  }
  return order.map((o, i) => ({ label: o.label, value: counts[i] }));
}

/** Choose daily granularity for short ranges, monthly for long ones. */
function bucketByRange(dates: Date[], range: Range): SeriesPoint[] {
  const days = Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000);
  return days <= 45 ? bucketByDay(dates, range) : bucketByMonth(dates, 12);
}

export const analyticsRepository = {
  /* ------------------------------ generic ------------------------------ */

  countLeadsInRange(range: Range) {
    return db.lead.count({ where: { createdAt: { gte: range.from, lte: range.to } } });
  },
  countApplicationsInRange(range: Range) {
    return db.application.count({ where: { createdAt: { gte: range.from, lte: range.to } } });
  },
  countNotificationsInRange(range: Range) {
    return db.notification.count({ where: { deletedAt: null, createdAt: { gte: range.from, lte: range.to } } });
  },

  /* --------------------------- executive KPIs -------------------------- */

  async overviewCounts() {
    const [
      totalLeads,
      activeLeads,
      convertedLeads,
      totalJobs,
      activeJobs,
      totalApplications,
      interviewsScheduled,
      hiredCandidates,
      blogPosts,
      cmsPages,
      mediaAgg,
      activeUsers,
    ] = await Promise.all([
      db.lead.count(),
      db.lead.count({ where: { isArchived: false, status: { notIn: ["WON", "LOST"] } } }),
      db.lead.count({ where: { status: "WON" } }),
      db.job.count(),
      db.job.count({ where: { isPublished: true, isClosed: false, isArchived: false } }),
      db.application.count(),
      db.interview.count(),
      db.application.count({ where: { status: "HIRED" } }),
      db.blogPost.count({ where: { status: "PUBLISHED" } }),
      db.cmsPage.count({ where: { status: "PUBLISHED" } }),
      db.media.aggregate({ where: { deletedAt: null }, _count: { _all: true }, _sum: { size: true } }),
      db.user.count({ where: { isActive: true } }),
    ]);
    return {
      totalLeads,
      activeLeads,
      convertedLeads,
      totalJobs,
      activeJobs,
      totalApplications,
      interviewsScheduled,
      hiredCandidates,
      blogPosts,
      cmsPages,
      mediaAssets: mediaAgg._count._all,
      storageBytes: mediaAgg._sum.size ?? 0,
      activeUsers,
    };
  },

  loginsInRange(range: Range) {
    return db.user.count({ where: { lastLoginAt: { gte: range.from, lte: range.to } } });
  },

  /* ------------------------------- CRM -------------------------------- */

  async leadGrowth(range: Range): Promise<SeriesPoint[]> {
    const rows = await db.lead.findMany({
      where: { createdAt: { gte: range.from, lte: range.to } },
      select: { createdAt: true },
    });
    return bucketByRange(rows.map((r) => r.createdAt), range);
  },

  async leadSources(): Promise<NameValue[]> {
    const rows = await db.lead.groupBy({ by: ["source"], _count: { _all: true } });
    return rows.map((r) => ({ name: r.source, value: r._count._all })).sort((a, b) => b.value - a.value);
  },

  async leadPipeline(): Promise<NameValue[]> {
    const rows = await db.lead.groupBy({ by: ["status"], _count: { _all: true }, where: { isArchived: false } });
    return rows.map((r) => ({ name: r.status, value: r._count._all }));
  },

  async leadFunnel(): Promise<NameValue[]> {
    const order: string[] = ["NEW", "CONTACTED", "MEETING_SCHEDULED", "PROPOSAL_SENT", "NEGOTIATION", "WON"];
    const rows = await db.lead.groupBy({ by: ["status"], _count: { _all: true } });
    const map = new Map(rows.map((r) => [r.status, r._count._all]));
    return order.map((s) => ({ name: s, value: map.get(s as never) ?? 0 }));
  },

  async topReps(): Promise<NameValue[]> {
    const rows = await db.lead.groupBy({
      by: ["assignedUserId"],
      _count: { _all: true },
      where: { assignedUserId: { not: null } },
      orderBy: { _count: { assignedUserId: "desc" } },
      take: 5,
    });
    const ids = rows.map((r) => r.assignedUserId!).filter(Boolean);
    const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
    const names = new Map(users.map((u) => [u.id, u.name]));
    return rows.map((r) => ({ name: names.get(r.assignedUserId!) ?? "Unknown", value: r._count._all }));
  },

  async leadConversion() {
    const [total, won, lost] = await Promise.all([
      db.lead.count(),
      db.lead.count({ where: { status: "WON" } }),
      db.lead.count({ where: { status: "LOST" } }),
    ]);
    const rate = total > 0 ? Math.round((won / total) * 1000) / 10 : 0;
    return { total, won, lost, rate };
  },

  /** Open-pipeline leads with no owner — a landing-page decision signal, not a chart input. */
  unassignedLeads(): Promise<number> {
    return db.lead.count({
      where: { assignedUserId: null, isArchived: false, status: { notIn: ["WON", "LOST"] } },
    });
  },

  /* ------------------------------- ATS -------------------------------- */

  async applicationsPerMonth(): Promise<SeriesPoint[]> {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);
    const rows = await db.application.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } });
    return bucketByMonth(rows.map((r) => r.createdAt), 12);
  },

  async applicationsPerJob(): Promise<NameValue[]> {
    const rows = await db.application.groupBy({
      by: ["jobId"],
      _count: { _all: true },
      orderBy: { _count: { jobId: "desc" } },
      take: 6,
    });
    const ids = rows.map((r) => r.jobId);
    const jobs = await db.job.findMany({ where: { id: { in: ids } }, select: { id: true, title: true } });
    const titles = new Map(jobs.map((j) => [j.id, j.title]));
    return rows.map((r) => ({ name: titles.get(r.jobId) ?? "Unknown", value: r._count._all }));
  },

  async hiringFunnel(): Promise<NameValue[]> {
    const order = ["APPLIED", "HR_SCREENING", "TECHNICAL_TEST", "INTERVIEW_SCHEDULED", "OFFER_SENT", "HIRED"];
    const rows = await db.application.groupBy({ by: ["status"], _count: { _all: true } });
    const map = new Map(rows.map((r) => [r.status, r._count._all]));
    return order.map((s) => ({ name: s, value: map.get(s as never) ?? 0 }));
  },

  async atsRates() {
    const [interviews, completed, offers, hired, rejectedAfterOffer, openPositions, filled] = await Promise.all([
      db.application.count({ where: { status: { in: ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED", "OFFER_SENT", "HIRED", "REJECTED"] } } }),
      db.application.count({ where: { status: { in: ["OFFER_SENT", "HIRED"] } } }),
      db.application.count({ where: { status: { in: ["OFFER_SENT", "HIRED"] } } }),
      db.application.count({ where: { status: "HIRED" } }),
      db.application.count({ where: { status: "REJECTED" } }),
      db.job.count({ where: { isPublished: true, isClosed: false, isArchived: false } }),
      db.job.count({ where: { isClosed: true } }),
    ]);
    const interviewSuccessRate = interviews > 0 ? Math.round((completed / interviews) * 1000) / 10 : 0;
    const offerAcceptanceRate = offers > 0 ? Math.round((hired / offers) * 1000) / 10 : 0;
    return { interviewSuccessRate, offerAcceptanceRate, openPositions, jobsFilled: filled, hired, rejectedAfterOffer };
  },

  /** Applications still in the hiring pipeline (not yet hired or rejected). */
  openApplications(): Promise<number> {
    return db.application.count({ where: { status: { notIn: ["HIRED", "REJECTED"] } } });
  },

  /** Published, open job postings. */
  openJobs(): Promise<number> {
    return db.job.count({ where: { isPublished: true, isClosed: false, isArchived: false } });
  },

  /** Interviews scheduled and still in the future. */
  interviewsUpcoming(): Promise<number> {
    return db.interview.count({ where: { status: "SCHEDULED", scheduledAt: { gte: new Date() } } });
  },

  /* ------------------------------- Blog ------------------------------- */

  async blogTotals() {
    const [totalViews, posts, published] = await Promise.all([
      db.blogView.count(),
      db.blogPost.count(),
      db.blogPost.count({ where: { status: "PUBLISHED" } }),
    ]);
    return { totalViews, posts, published };
  },

  async mostViewedPosts(): Promise<NameValue[]> {
    const rows = await db.blogPost.findMany({
      select: { title: true, _count: { select: { views: true } } },
      orderBy: { views: { _count: "desc" } },
      take: 6,
    });
    return rows.map((r) => ({ name: r.title, value: r._count.views }));
  },

  async blogViewsPerMonth(): Promise<SeriesPoint[]> {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);
    const rows = await db.blogView.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } });
    return bucketByMonth(rows.map((r) => r.createdAt), 12);
  },

  async categoryPerformance(): Promise<NameValue[]> {
    const rows = await db.category.findMany({
      select: { name: true, _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
      take: 8,
    });
    return rows.map((r) => ({ name: r.name, value: r._count.posts }));
  },

  async authorPerformance(): Promise<NameValue[]> {
    const rows = await db.author.findMany({
      select: { name: true, _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
      take: 6,
    });
    return rows.map((r) => ({ name: r.name, value: r._count.posts }));
  },

  async readingTimeDistribution(): Promise<NameValue[]> {
    const posts = await db.blogPost.findMany({ select: { readingTime: true } });
    const buckets = [
      { name: "1–3 min", test: (t: number) => t <= 3 },
      { name: "4–6 min", test: (t: number) => t >= 4 && t <= 6 },
      { name: "7–10 min", test: (t: number) => t >= 7 && t <= 10 },
      { name: "10+ min", test: (t: number) => t > 10 },
    ];
    return buckets.map((b) => ({ name: b.name, value: posts.filter((p) => b.test(p.readingTime)).length }));
  },

  async publishingFrequency(): Promise<SeriesPoint[]> {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);
    const rows = await db.blogPost.findMany({
      where: { status: "PUBLISHED", publishedAt: { gte: since } },
      select: { publishedAt: true },
    });
    return bucketByMonth(rows.map((r) => r.publishedAt ?? new Date()), 12);
  },

  /* ------------------------------- CMS -------------------------------- */

  async cmsStatusCounts(): Promise<NameValue[]> {
    const rows = await db.cmsPage.groupBy({ by: ["status"], _count: { _all: true } });
    return rows.map((r) => ({ name: r.status, value: r._count._all }));
  },

  async cmsRecentlyUpdated() {
    return db.cmsPage.findMany({
      select: { id: true, title: true, slug: true, status: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
    });
  },

  async cmsContentGrowth(): Promise<SeriesPoint[]> {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);
    const rows = await db.cmsPage.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } });
    return bucketByMonth(rows.map((r) => r.createdAt), 12);
  },

  async mostEditedPages(): Promise<NameValue[]> {
    const rows = await db.activityLog.groupBy({
      by: ["entityId"],
      where: { entity: "CmsPage", action: { contains: "updated" } },
      _count: { _all: true },
      orderBy: { _count: { entityId: "desc" } },
      take: 6,
    });
    const ids = rows.map((r) => r.entityId);
    const pages = await db.cmsPage.findMany({ where: { id: { in: ids } }, select: { id: true, title: true } });
    const titles = new Map(pages.map((p) => [p.id, p.title]));
    return rows.map((r) => ({ name: titles.get(r.entityId) ?? "Deleted page", value: r._count._all }));
  },

  /* ------------------------------ Media ------------------------------- */

  async mediaTotals() {
    const agg = await db.media.aggregate({ where: { deletedAt: null }, _count: { _all: true }, _sum: { size: true } });
    const unused = await db.media.count({ where: { deletedAt: null, usages: { none: {} } } });
    return { total: agg._count._all, storageBytes: agg._sum.size ?? 0, unused };
  },

  async mediaTypeDistribution(): Promise<NameValue[]> {
    const rows = await db.media.groupBy({ by: ["kind"], where: { deletedAt: null }, _count: { _all: true } });
    return rows.map((r) => ({ name: r.kind, value: r._count._all }));
  },

  async mediaUploadsPerMonth(): Promise<SeriesPoint[]> {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);
    const rows = await db.media.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } });
    return bucketByMonth(rows.map((r) => r.createdAt), 12);
  },

  async largestFiles() {
    return db.media.findMany({
      where: { deletedAt: null },
      select: { id: true, originalName: true, size: true, kind: true },
      orderBy: { size: "desc" },
      take: 6,
    });
  },

  async mostUsedAssets() {
    const rows = await db.media.findMany({
      where: { deletedAt: null },
      select: { id: true, originalName: true, _count: { select: { usages: true } } },
      orderBy: { usages: { _count: "desc" } },
      take: 6,
    });
    return rows.map((r) => ({ name: r.originalName, value: r._count.usages }));
  },

  /* ------------------------------ Users ------------------------------- */

  async userTotals() {
    const [total, active] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { isActive: true } }),
    ]);
    return { total, active };
  },

  async roleDistribution(): Promise<NameValue[]> {
    const rows = await db.user.groupBy({ by: ["role"], _count: { _all: true } });
    return rows.map((r) => ({ name: r.role, value: r._count._all }));
  },

  async mostActiveUsers(): Promise<NameValue[]> {
    const rows = await db.activityLog.groupBy({
      by: ["userId"],
      where: { userId: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { userId: "desc" } },
      take: 6,
    });
    const ids = rows.map((r) => r.userId!).filter(Boolean);
    const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
    const names = new Map(users.map((u) => [u.id, u.name]));
    return rows.map((r) => ({ name: names.get(r.userId!) ?? "System", value: r._count._all }));
  },

  async loginTimeline(range: Range): Promise<SeriesPoint[]> {
    const rows = await db.user.findMany({
      where: { lastLoginAt: { gte: range.from, lte: range.to } },
      select: { lastLoginAt: true },
    });
    return bucketByRange(rows.map((r) => r.lastLoginAt ?? new Date()), range);
  },

  /* -------------------------- Notifications --------------------------- */

  async notificationTotals() {
    const [sent, unread, readRows] = await Promise.all([
      db.notification.count({ where: { deletedAt: null } }),
      db.notificationRecipient.count({ where: { readAt: null, archivedAt: null, deletedAt: null } }),
      db.notificationRecipient.count({ where: { readAt: { not: null } } }),
    ]);
    const totalRecipients = await db.notificationRecipient.count();
    const readRate = totalRecipients > 0 ? Math.round((readRows / totalRecipients) * 1000) / 10 : 0;
    return { sent, unread, readRate, deliveries: totalRecipients };
  },

  async notificationCategories(): Promise<NameValue[]> {
    const rows = await db.notification.groupBy({ by: ["module"], where: { deletedAt: null }, _count: { _all: true } });
    return rows.map((r) => ({ name: r.module, value: r._count._all }));
  },

  async notificationPriorities(): Promise<NameValue[]> {
    const rows = await db.notification.groupBy({ by: ["priority"], where: { deletedAt: null }, _count: { _all: true } });
    return rows.map((r) => ({ name: r.priority, value: r._count._all }));
  },

  /* ---------------------------- Activity ------------------------------ */

  async activityByModule(): Promise<NameValue[]> {
    const rows = await db.activityLog.groupBy({ by: ["entity"], _count: { _all: true } });
    return rows.map((r) => ({ name: r.entity, value: r._count._all })).sort((a, b) => b.value - a.value);
  },

  async activityDaily(range: Range): Promise<SeriesPoint[]> {
    const rows = await db.activityLog.findMany({
      where: { createdAt: { gte: range.from, lte: range.to } },
      select: { createdAt: true },
    });
    return bucketByRange(rows.map((r) => r.createdAt), range);
  },

  async activityPeakHours(range: Range): Promise<SeriesPoint[]> {
    const rows = await db.activityLog.findMany({
      where: { createdAt: { gte: range.from, lte: range.to } },
      select: { createdAt: true },
    });
    const counts = new Array(24).fill(0);
    for (const r of rows) counts[new Date(r.createdAt).getHours()] += 1;
    return counts.map((value, hour) => ({ label: `${String(hour).padStart(2, "0")}:00`, value }));
  },

  async recentEvents() {
    return db.activityLog.findMany({
      select: { id: true, entity: true, action: true, createdAt: true, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  },
};
