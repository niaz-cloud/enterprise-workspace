import { analyticsService } from "@/features/analytics/services/analytics-service";
import { resolveRange } from "@/features/analytics/lib/date-range";
import type { NameValue, ReportKey } from "@/features/analytics/types";

type Section = { title: string; headers: string[]; rows: (string | number)[][] };
export type Report = { filename: string; title: string; sections: Section[] };

const nvSection = (title: string, data: NameValue[], valueHeader = "Value"): Section => ({
  title,
  headers: ["Name", valueHeader],
  rows: data.map((d) => [d.name, d.value]),
});

/** Assembles a structured report (sections of tabular data) for a report key. */
export async function buildReport(key: ReportKey): Promise<Report> {
  const range = resolveRange({ preset: "30d" });

  switch (key) {
    case "executive": {
      const d = await analyticsService.executive(range);
      const k = d.kpis;
      return {
        filename: "executive-summary",
        title: "Executive Summary",
        sections: [
          {
            title: "Key Metrics",
            headers: ["Metric", "Value"],
            rows: [
              ["Total Leads", k.totalLeads.value],
              ["Active Leads", k.activeLeads.value],
              ["Converted Leads", k.convertedLeads.value],
              ["Total Jobs", k.totalJobs.value],
              ["Active Jobs", k.activeJobs.value],
              ["Total Applications", k.totalApplications.value],
              ["Interviews Scheduled", k.interviewsScheduled.value],
              ["Hired Candidates", k.hiredCandidates.value],
              ["Blog Posts", k.blogPosts.value],
              ["CMS Pages", k.cmsPages.value],
              ["Media Assets", k.mediaAssets.value],
              ["Notifications Today", k.notificationsToday.value],
              ["Active Users", k.activeUsers.value],
              ["Logins (30d)", k.loginCount.value],
              ["Storage Bytes", d.storageBytes],
            ],
          },
        ],
      };
    }
    case "crm": {
      const d = await analyticsService.crm(range);
      return {
        filename: "crm-report",
        title: "CRM Report",
        sections: [
          {
            title: "Conversion",
            headers: ["Metric", "Value"],
            rows: [
              ["Total Leads", d.conversion.total],
              ["Won", d.conversion.won],
              ["Lost", d.conversion.lost],
              ["Conversion Rate %", d.conversion.rate],
            ],
          },
          nvSection("Lead Sources", d.sources, "Leads"),
          nvSection("Pipeline Status", d.pipeline, "Leads"),
          nvSection("Sales Funnel", d.funnel, "Leads"),
          nvSection("Top Representatives", d.topReps, "Leads"),
        ],
      };
    }
    case "ats": {
      const d = await analyticsService.ats();
      return {
        filename: "ats-report",
        title: "Recruitment Report",
        sections: [
          {
            title: "Rates",
            headers: ["Metric", "Value"],
            rows: [
              ["Open Positions", d.rates.openPositions],
              ["Jobs Filled", d.rates.jobsFilled],
              ["Interview Success Rate %", d.rates.interviewSuccessRate],
              ["Offer Acceptance Rate %", d.rates.offerAcceptanceRate],
            ],
          },
          nvSection("Hiring Funnel", d.funnel, "Applications"),
          nvSection("Applications Per Job", d.perJob, "Applications"),
          { title: "Applications Per Month", headers: ["Month", "Applications"], rows: d.perMonth.map((p) => [p.label, p.value]) },
        ],
      };
    }
    case "blog": {
      const d = await analyticsService.blog();
      return {
        filename: "blog-report",
        title: "Knowledge Center Report",
        sections: [
          { title: "Totals", headers: ["Metric", "Value"], rows: [["Total Views", d.totals.totalViews], ["Published", d.totals.published], ["Total Posts", d.totals.posts]] },
          nvSection("Most Viewed", d.mostViewed, "Views"),
          nvSection("Category Performance", d.categories, "Posts"),
          nvSection("Author Performance", d.authors, "Posts"),
        ],
      };
    }
    case "cms": {
      const d = await analyticsService.cms();
      return {
        filename: "cms-report",
        title: "CMS Report",
        sections: [
          nvSection("Page Status", d.status, "Pages"),
          nvSection("Most Edited Pages", d.mostEdited, "Edits"),
          { title: "Recently Updated", headers: ["Title", "Status", "Updated"], rows: d.recentlyUpdated.map((p) => [p.title, p.status, new Date(p.updatedAt).toISOString().slice(0, 10)]) },
        ],
      };
    }
    case "media": {
      const d = await analyticsService.media();
      return {
        filename: "media-report",
        title: "Media Report",
        sections: [
          { title: "Totals", headers: ["Metric", "Value"], rows: [["Total Assets", d.totals.total], ["Storage Bytes", d.totals.storageBytes], ["Unused Assets", d.totals.unused]] },
          nvSection("File Type Distribution", d.types, "Assets"),
          nvSection("Most Used Assets", d.mostUsed, "Uses"),
          { title: "Largest Files", headers: ["Name", "Bytes", "Kind"], rows: d.largest.map((f) => [f.originalName, f.size, f.kind]) },
        ],
      };
    }
    case "notifications": {
      const d = await analyticsService.notifications();
      return {
        filename: "notification-report",
        title: "Notification Report",
        sections: [
          { title: "Totals", headers: ["Metric", "Value"], rows: [["Sent", d.totals.sent], ["Unread", d.totals.unread], ["Read Rate %", d.totals.readRate], ["Deliveries", d.totals.deliveries]] },
          nvSection("Categories", d.categories, "Notifications"),
          nvSection("Priority Distribution", d.priorities, "Notifications"),
        ],
      };
    }
    case "users": {
      const d = await analyticsService.users(range);
      return {
        filename: "user-activity-report",
        title: "User Activity Report",
        sections: [
          { title: "Totals", headers: ["Metric", "Value"], rows: [["Total Users", d.totals.total], ["Active Users", d.totals.active]] },
          nvSection("Role Distribution", d.roles, "Users"),
          nvSection("Most Active Users", d.mostActive, "Events"),
        ],
      };
    }
  }
}

function escapeCsv(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Serializes a report into a multi-section CSV document. */
export function reportToCsv(report: Report): string {
  const lines: string[] = [report.title, ""];
  for (const section of report.sections) {
    lines.push(section.title);
    lines.push(section.headers.map(escapeCsv).join(","));
    for (const row of section.rows) lines.push(row.map(escapeCsv).join(","));
    lines.push("");
  }
  return lines.join("\r\n");
}
