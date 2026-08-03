import { z } from "zod";

import {
  LEAD_STATUS_ORDER,
  LEAD_SORT_FIELDS,
  type LeadStatusValue,
} from "@/features/leads/lib/constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Public contact-form submission (validated server-side). */
export const publicLeadSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  companyName: z.string().trim().min(1, "Company name is required").max(160),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  phone: optionalText(40),
  country: optionalText(80),
  companySize: optionalText(80),
  industry: optionalText(80),
  serviceInterested: optionalText(160),
  estimatedBudget: optionalText(80),
  projectTimeline: optionalText(80),
  source: optionalText(80),
  message: z
    .string()
    .trim()
    .min(10, "Please add a few details about your project")
    .max(5000),
  consent: z.coerce.boolean().refine((v) => v === true, {
    message: "You must accept the Privacy Policy",
  }),
  // Honeypot: accepted by validation (any value), then handled downstream — a
  // non-empty value silently short-circuits the submission as spam.
  website: z.string().max(200).optional(),
});

export type PublicLeadInput = z.infer<typeof publicLeadSchema>;

const leadStatusEnum = z.enum(
  LEAD_STATUS_ORDER as [LeadStatusValue, ...LeadStatusValue[]]
);

/** Admin list query / filters. */
export const leadFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
  sort: z.enum(LEAD_SORT_FIELDS as [string, ...string[]]).optional(),
  order: z.enum(["asc", "desc"]).optional(),
  search: z.string().trim().max(200).optional(),
  status: leadStatusEnum.optional(),
  industry: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
  budget: z.string().trim().max(80).optional(),
  assignedUserId: z.string().trim().max(60).optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
  archived: z.enum(["true", "false"]).optional(),
});

export type LeadFilterInput = z.infer<typeof leadFilterSchema>;

export const updateStatusSchema = z.object({
  status: leadStatusEnum,
});

export const assignLeadSchema = z.object({
  assignedUserId: z
    .string()
    .trim()
    .max(60)
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
});

export const addNoteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty").max(4000),
});
