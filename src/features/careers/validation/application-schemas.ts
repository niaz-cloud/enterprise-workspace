import { z } from "zod";

import {
  APPLICATION_STATUS_ORDER,
  INTERVIEW_TYPE_ORDER,
  type ApplicationStatusValue,
} from "@/features/careers/lib/constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const optionalUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined))
    .refine(
      (v) => !v || /^https?:\/\/.+/.test(v),
      "Enter a valid URL (starting with http:// or https://)"
    );

const statusEnum = z.enum(
  APPLICATION_STATUS_ORDER as [ApplicationStatusValue, ...ApplicationStatusValue[]]
);

/** Public application submission (text fields; the resume file is validated separately). */
export const publicApplicationSchema = z.object({
  jobId: z.string().trim().min(1, "Missing job reference"),
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  phone: optionalText(40),
  country: optionalText(80),
  coverLetter: optionalText(6000),
  portfolio: optionalUrl(300),
  github: optionalUrl(300),
  linkedin: optionalUrl(300),
  expectedSalary: optionalText(80),
  noticePeriod: optionalText(80),
  yearsOfExperience: optionalText(40),
  education: optionalText(200),
  consent: z.coerce.boolean().refine((v) => v === true, {
    message: "You must accept the Privacy Policy",
  }),
  website: z.string().max(200).optional(), // honeypot
});

export type PublicApplicationInput = z.infer<typeof publicApplicationSchema>;

export const applicationFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
  sort: z.enum(["createdAt", "lastName", "status"]).optional(),
  order: z.enum(["asc", "desc"]).optional(),
  search: z.string().trim().max(200).optional(),
  status: statusEnum.optional(),
  jobId: z.string().trim().max(60).optional(),
  country: z.string().trim().max(80).optional(),
  archived: z.enum(["true", "false"]).optional(),
});

export type ApplicationFilterInput = z.infer<typeof applicationFilterSchema>;

export const updateApplicationStatusSchema = z.object({
  status: statusEnum,
});

export const addCandidateNoteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty").max(4000),
});

export const scheduleInterviewSchema = z.object({
  type: z.enum(INTERVIEW_TYPE_ORDER as [string, ...string[]]),
  scheduledAt: z
    .string()
    .trim()
    .min(1, "Pick a date and time")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Invalid date/time"),
  durationMinutes: z.coerce.number().int().positive().max(600).optional().default(60),
  location: optionalText(300),
  notes: optionalText(2000),
});

export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;
