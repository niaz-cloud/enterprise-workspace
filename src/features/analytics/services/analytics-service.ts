import { analyticsRepository as repo } from "@/features/analytics/repository/analytics-repository";
import {
  previousRange,
  computeTrend,
  resolveRange,
  type DateRange,
} from "@/features/analytics/lib/date-range";
import type { Kpi } from "@/features/analytics/types";

const flat: Pick<Kpi, "trendPct" | "direction"> = { trendPct: null, direction: "flat" };

export const analyticsService = {
  /* --------------------------- Executive ---------------------------- */
  async executive(range: DateRange) {
    const prev = previousRange(range);
    const today = resolveRange({ preset: "today" });

    const [counts, leadsCur, leadsPrev, appsCur, appsPrev, notifsToday, logins, leadGrowth, activityDaily] =
      await Promise.all([
        repo.overviewCounts(),
        repo.countLeadsInRange(range),
        repo.countLeadsInRange(prev),
        repo.countApplicationsInRange(range),
        repo.countApplicationsInRange(prev),
        repo.countNotificationsInRange(today),
        repo.loginsInRange(range),
        repo.leadGrowth(range),
        repo.activityDaily(range),
      ]);

    const kpis: Record<string, Kpi> = {
      totalLeads: { value: counts.totalLeads, ...computeTrend(leadsCur, leadsPrev) },
      activeLeads: { value: counts.activeLeads, ...flat },
      convertedLeads: { value: counts.convertedLeads, ...flat },
      totalJobs: { value: counts.totalJobs, ...flat },
      activeJobs: { value: counts.activeJobs, ...flat },
      totalApplications: { value: counts.totalApplications, ...computeTrend(appsCur, appsPrev) },
      interviewsScheduled: { value: counts.interviewsScheduled, ...flat },
      hiredCandidates: { value: counts.hiredCandidates, ...flat },
      blogPosts: { value: counts.blogPosts, ...flat },
      cmsPages: { value: counts.cmsPages, ...flat },
      mediaAssets: { value: counts.mediaAssets, ...flat },
      notificationsToday: { value: notifsToday, ...flat },
      activeUsers: { value: counts.activeUsers, ...flat },
      loginCount: { value: logins, ...flat },
    };

    return { kpis, storageBytes: counts.storageBytes, leadGrowth, activityDaily };
  },

  /* ------------------------------- CRM ------------------------------ */
  async crm(range: DateRange) {
    const [growth, sources, pipeline, funnel, topReps, conversion] = await Promise.all([
      repo.leadGrowth(range),
      repo.leadSources(),
      repo.leadPipeline(),
      repo.leadFunnel(),
      repo.topReps(),
      repo.leadConversion(),
    ]);
    return { growth, sources, pipeline, funnel, topReps, conversion };
  },

  /* ------------------------------- ATS ------------------------------ */
  async ats() {
    const [perMonth, perJob, funnel, rates] = await Promise.all([
      repo.applicationsPerMonth(),
      repo.applicationsPerJob(),
      repo.hiringFunnel(),
      repo.atsRates(),
    ]);
    return { perMonth, perJob, funnel, rates };
  },

  /* ------------------------------- Blog ----------------------------- */
  async blog() {
    const [totals, mostViewed, viewsPerMonth, categories, authors, readingTime, publishing] = await Promise.all([
      repo.blogTotals(),
      repo.mostViewedPosts(),
      repo.blogViewsPerMonth(),
      repo.categoryPerformance(),
      repo.authorPerformance(),
      repo.readingTimeDistribution(),
      repo.publishingFrequency(),
    ]);
    return { totals, mostViewed, viewsPerMonth, categories, authors, readingTime, publishing };
  },

  /* ------------------------------- CMS ------------------------------ */
  async cms() {
    const [status, recentlyUpdated, growth, mostEdited] = await Promise.all([
      repo.cmsStatusCounts(),
      repo.cmsRecentlyUpdated(),
      repo.cmsContentGrowth(),
      repo.mostEditedPages(),
    ]);
    return { status, recentlyUpdated, growth, mostEdited };
  },

  /* ------------------------------ Media ----------------------------- */
  async media() {
    const [totals, types, uploads, largest, mostUsed] = await Promise.all([
      repo.mediaTotals(),
      repo.mediaTypeDistribution(),
      repo.mediaUploadsPerMonth(),
      repo.largestFiles(),
      repo.mostUsedAssets(),
    ]);
    return { totals, types, uploads, largest, mostUsed };
  },

  /* ------------------------------ Users ----------------------------- */
  async users(range: DateRange) {
    const [totals, roles, mostActive, timeline] = await Promise.all([
      repo.userTotals(),
      repo.roleDistribution(),
      repo.mostActiveUsers(),
      repo.loginTimeline(range),
    ]);
    return { totals, roles, mostActive, timeline };
  },

  /* -------------------------- Notifications ------------------------- */
  async notifications() {
    const [totals, categories, priorities] = await Promise.all([
      repo.notificationTotals(),
      repo.notificationCategories(),
      repo.notificationPriorities(),
    ]);
    return { totals, categories, priorities };
  },

  /* ---------------------------- Activity ---------------------------- */
  async activity(range: DateRange) {
    const [byModule, daily, peakHours, recent] = await Promise.all([
      repo.activityByModule(),
      repo.activityDaily(range),
      repo.activityPeakHours(range),
      repo.recentEvents(),
    ]);
    return { byModule, daily, peakHours, recent };
  },

  /* --------------------------------------------------------------------
   * Compact landing-page data. Deliberately separate from the section
   * methods above: each one below feeds exactly one zone of the redesigned
   * /admin dashboard and is called independently (so each zone's Suspense
   * boundary can stream on its own), and none of them touch the expensive
   * row-scanning aggregations (mostViewedPosts, activityPeakHours, etc.) —
   * those stay behind on the per-module detail pages.
   * ------------------------------------------------------------------ */

  /** Zone 1 — KPI strip. */
  async landingKpis(range: DateRange) {
    const prev = previousRange(range);
    const [counts, leadsCur, leadsPrev, notifTotals, openApplications] = await Promise.all([
      repo.overviewCounts(),
      repo.countLeadsInRange(range),
      repo.countLeadsInRange(prev),
      repo.notificationTotals(),
      repo.openApplications(),
    ]);
    const kpis: Record<string, Kpi> = {
      newLeads: { value: leadsCur, ...computeTrend(leadsCur, leadsPrev) },
      openApplications: { value: openApplications, ...flat },
      publishedPosts: { value: counts.blogPosts, ...flat },
      storageBytes: { value: counts.storageBytes, ...flat },
      unreadNotifications: { value: notifTotals.unread, ...flat },
    };
    return { kpis };
  },

  /** Zone 2 — primary trend chart + recent activity feed. */
  async landingTrend(range: DateRange) {
    const [leadGrowth, recent] = await Promise.all([repo.leadGrowth(range), repo.recentEvents()]);
    return { leadGrowth, recent };
  },

  /** Zone 3 — per-module summary numbers (CRM/ATS/CMS/Media/Users/Notifications). */
  async landingModules(range: DateRange) {
    const [
      newLeads,
      conversion,
      unassignedLeads,
      openJobs,
      newApplications,
      interviewsUpcoming,
      cmsStatus,
      mediaTotals,
      userTotals,
      notifTotals,
    ] = await Promise.all([
      repo.countLeadsInRange(range),
      repo.leadConversion(),
      repo.unassignedLeads(),
      repo.openJobs(),
      repo.countApplicationsInRange(range),
      repo.interviewsUpcoming(),
      repo.cmsStatusCounts(),
      repo.mediaTotals(),
      repo.userTotals(),
      repo.notificationTotals(),
    ]);
    return {
      newLeads,
      conversion,
      unassignedLeads,
      openJobs,
      newApplications,
      interviewsUpcoming,
      cmsStatus,
      mediaTotals,
      userTotals,
      notifTotals,
    };
  },
};
