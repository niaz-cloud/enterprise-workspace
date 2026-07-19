import { z } from "zod";

const optStr = (max = 4000) =>
  z.string().trim().max(max).optional().transform((v) => (v && v.length ? v : null));
const optEmail = () =>
  z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v && v.length ? v : null))
    .refine((v) => v === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Enter a valid email");
const optDate = () =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length ? new Date(v) : null))
    .refine((v) => v === null || !Number.isNaN(v.getTime()), "Invalid date");
const optId = () => z.string().trim().max(60).optional().transform((v) => (v && v.length ? v : null));

const STAGE = ["NEW_LEAD", "CONTACTED", "DISCOVERY", "QUALIFIED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"] as const;
const PRIORITY = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
const PROPOSAL_STATUS = ["DRAFT", "SENT", "ACCEPTED", "REJECTED"] as const;
const CONTRACT_STATUS = ["DRAFT", "ACTIVE", "EXPIRED", "RENEWED", "TERMINATED"] as const;
const ACTIVITY_TYPE = ["CALL", "MEETING", "EMAIL", "FOLLOW_UP", "DEMO", "DISCOVERY"] as const;
const LINE_TYPE = ["FIXED", "HOURLY"] as const;

/* --------------------------- Opportunity ----------------------------- */
export const opportunitySchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  companyName: z.string().trim().min(1, "Company is required").max(160),
  contactPerson: optStr(120),
  email: optEmail(),
  phone: optStr(60),
  industry: optStr(80),
  source: optStr(80),
  value: z.coerce.number().int().min(0).max(1_000_000_000).optional().transform((v) => v ?? 0),
  currency: z.string().trim().min(1).max(10).default("USD"),
  probability: z.coerce.number().int().min(0).max(100).optional().transform((v) => v ?? 10),
  expectedCloseDate: optDate(),
  priority: z.enum(PRIORITY).default("MEDIUM"),
  stage: z.enum(STAGE).default("NEW_LEAD"),
  notes: optStr(4000),
  lostReason: optStr(500),
  ownerId: optId(),
  leadId: optId(),
});
export type OpportunityInput = z.infer<typeof opportunitySchema>;

export const opportunityFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(50).optional(),
  search: z.string().trim().max(200).optional(),
  stage: z.enum(STAGE).optional(),
  priority: z.enum(PRIORITY).optional(),
  ownerId: z.string().trim().max(60).optional(),
});
export type OpportunityFilterInput = z.infer<typeof opportunityFilterSchema>;

export const moveOpportunitySchema = z.object({
  id: z.string().trim().min(1),
  stage: z.enum(STAGE),
  boardOrder: z.coerce.number().int().min(0).max(100000),
});

/* ---------------------------- Proposal ------------------------------- */
export const lineItemSchema = z.object({
  description: z.string().trim().min(1).max(300),
  quantity: z.coerce.number().min(0).max(100000),
  unitPrice: z.coerce.number().int().min(0).max(1_000_000_000),
  type: z.enum(LINE_TYPE).default("FIXED"),
});

export const proposalSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  clientName: z.string().trim().min(1, "Client name is required").max(160),
  contactPerson: optStr(120),
  clientEmail: optEmail(),
  opportunityId: optId(),
  logoUrl: optStr(400),
  executiveSummary: optStr(4000),
  scopeOfWork: optStr(6000),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(40).optional().transform((v) => v ?? []),
  timelineText: optStr(2000),
  techStack: z.array(z.string().trim().min(1).max(60)).max(40).optional().transform((v) => v ?? []),
  paymentSchedule: optStr(2000),
  terms: optStr(6000),
  currency: z.string().trim().min(1).max(10).default("USD"),
  discountPct: z.coerce.number().int().min(0).max(100).optional().transform((v) => v ?? 0),
  taxPct: z.coerce.number().int().min(0).max(100).optional().transform((v) => v ?? 0),
  lineItems: z.array(lineItemSchema).max(100).optional().transform((v) => v ?? []),
});
export type ProposalInput = z.infer<typeof proposalSchema>;

export const proposalStatusSchema = z.object({ status: z.enum(PROPOSAL_STATUS) });

/* ---------------------------- Contract ------------------------------- */
export const contractSchema = z.object({
  number: z.string().trim().min(1, "Contract number is required").max(60),
  title: z.string().trim().min(1, "Title is required").max(200),
  opportunityId: optId(),
  proposalId: optId(),
  clientId: optId(),
  status: z.enum(CONTRACT_STATUS).default("DRAFT"),
  value: z.coerce.number().int().min(0).max(1_000_000_000).optional().transform((v) => (v === undefined || Number.isNaN(v) ? null : v)),
  currency: z.string().trim().min(1).max(10).default("USD"),
  startDate: optDate(),
  endDate: optDate(),
  renewalDate: optDate(),
  signedDate: optDate(),
  documentUrl: optStr(400),
  notes: optStr(2000),
});
export type ContractInput = z.infer<typeof contractSchema>;

/* -------------------------- Activity / Meeting ----------------------- */
export const salesActivitySchema = z.object({
  opportunityId: optId(),
  type: z.enum(ACTIVITY_TYPE).default("CALL"),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  notes: optStr(2000),
  outcome: optStr(1000),
  dueDate: optDate(),
  reminderAt: optDate(),
  completed: z.coerce.boolean().optional().transform((v) => !!v),
  ownerId: optId(),
});
export type SalesActivityInput = z.infer<typeof salesActivitySchema>;

export const meetingSchema = z.object({
  opportunityId: optId(),
  title: z.string().trim().min(1, "Title is required").max(200),
  agenda: optStr(2000),
  scheduledAt: z.string().trim().min(1, "Date is required").transform((v) => new Date(v)).refine((v) => !Number.isNaN(v.getTime()), "Invalid date"),
  participants: z.array(z.string().trim().min(1).max(120)).max(40).optional().transform((v) => v ?? []),
  notes: optStr(2000),
  outcome: optStr(1000),
  nextAction: optStr(500),
});
export type MeetingInput = z.infer<typeof meetingSchema>;
