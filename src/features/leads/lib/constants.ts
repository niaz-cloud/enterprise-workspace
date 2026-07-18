import type { LeadStatus } from "@/generated/prisma/client";

/**
 * Client-safe lead status literals mirroring the Prisma `LeadStatus` enum.
 * Defined locally (with a `satisfies` check) so this module carries no Prisma
 * runtime and can be imported by Client Components (badges, controls).
 */
export const LEAD_STATUS = {
  NEW: "NEW",
  CONTACTED: "CONTACTED",
  MEETING_SCHEDULED: "MEETING_SCHEDULED",
  PROPOSAL_SENT: "PROPOSAL_SENT",
  NEGOTIATION: "NEGOTIATION",
  WON: "WON",
  LOST: "LOST",
} as const satisfies Record<string, LeadStatus>;

export type LeadStatusValue = (typeof LEAD_STATUS)[keyof typeof LEAD_STATUS];

/** Pipeline order used for the status dropdown and timeline. */
export const LEAD_STATUS_ORDER: LeadStatusValue[] = [
  LEAD_STATUS.NEW,
  LEAD_STATUS.CONTACTED,
  LEAD_STATUS.MEETING_SCHEDULED,
  LEAD_STATUS.PROPOSAL_SENT,
  LEAD_STATUS.NEGOTIATION,
  LEAD_STATUS.WON,
  LEAD_STATUS.LOST,
];

export const LEAD_STATUS_LABELS: Record<LeadStatusValue, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  MEETING_SCHEDULED: "Meeting Scheduled",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

/** Tailwind badge styles per status (plus an Archived pseudo-state). */
export const LEAD_STATUS_STYLES: Record<LeadStatusValue | "ARCHIVED", string> = {
  NEW: "bg-primary/10 text-primary",
  CONTACTED: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  MEETING_SCHEDULED: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  PROPOSAL_SENT: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  NEGOTIATION: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  WON: "bg-success/10 text-success",
  LOST: "bg-destructive/10 text-destructive",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export function leadStatusLabel(status: string): string {
  return LEAD_STATUS_LABELS[status as LeadStatusValue] ?? status;
}

export const LEAD_SOURCE_CONTACT_FORM = "Contact Form";

/** Static filter option lists (mirror the public contact form options). */
export const LEAD_COUNTRY_OPTIONS = [
  "Germany",
  "Norway",
  "United Kingdom",
  "United States",
  "Netherlands",
  "Sweden",
  "Denmark",
  "Canada",
  "Other",
];

export const LEAD_INDUSTRY_OPTIONS = [
  "FinTech",
  "Healthcare",
  "E-commerce",
  "Logistics",
  "Manufacturing",
  "EdTech",
  "Other",
];

export const LEAD_BUDGET_OPTIONS = [
  "Under $25,000",
  "$25,000 – $50,000",
  "$50,000 – $100,000",
  "$100,000 – $250,000",
  "$250,000+",
];

export const LEAD_PAGE_SIZE_DEFAULT = 10;
export const LEAD_PAGE_SIZE_MAX = 50;

export type LeadSortField = "createdAt" | "companyName" | "status" | "fullName";
export const LEAD_SORT_FIELDS: LeadSortField[] = [
  "createdAt",
  "companyName",
  "status",
  "fullName",
];
