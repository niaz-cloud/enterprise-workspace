import type { LeadStatus } from "@/generated/prisma/client";
import { STATUS_TONE_CLASS } from "@/lib/status-tone";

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

/**
 * Pipeline-stage colour, by meaning rather than one-hue-per-stage — see the
 * matching comment in features/careers/lib/constants.ts for the rationale.
 */
export const LEAD_STATUS_STYLES: Record<LeadStatusValue | "ARCHIVED", string> = {
  NEW: STATUS_TONE_CLASS.brand,
  CONTACTED: STATUS_TONE_CLASS.information,
  MEETING_SCHEDULED: STATUS_TONE_CLASS.information,
  PROPOSAL_SENT: STATUS_TONE_CLASS.warning,
  NEGOTIATION: STATUS_TONE_CLASS.warning,
  WON: STATUS_TONE_CLASS.success,
  LOST: STATUS_TONE_CLASS.destructive,
  ARCHIVED: STATUS_TONE_CLASS.neutral,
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
