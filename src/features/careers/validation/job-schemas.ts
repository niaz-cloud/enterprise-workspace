import { z } from "zod";

import {
  EMPLOYMENT_TYPE_ORDER,
  EXPERIENCE_LEVEL_ORDER,
  WORK_MODE_ORDER,
} from "@/features/careers/lib/constants";

/** Accepts a newline/comma list (from a textarea) or an array → cleaned string[]. */
const listField = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => {
    if (!v) return [] as string[];
    const arr = Array.isArray(v) ? v : v.split(/\r?\n/);
    return arr.map((s) => s.trim()).filter(Boolean);
  });

const employmentEnum = z.enum(
  EMPLOYMENT_TYPE_ORDER as [string, ...string[]]
);
const experienceEnum = z.enum(
  EXPERIENCE_LEVEL_ORDER as [string, ...string[]]
);
const workModeEnum = z.enum(WORK_MODE_ORDER as [string, ...string[]]);

export const jobInputSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only")
    .max(180)
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  department: z.string().trim().max(80).optional().transform((v) => (v ? v : undefined)),
  employmentType: employmentEnum,
  experienceLevel: experienceEnum,
  location: z.string().trim().min(1, "Location is required").max(160),
  workMode: workModeEnum,
  salaryRange: z.string().trim().max(120).optional().transform((v) => (v ? v : undefined)),
  technologyStack: listField,
  description: z.string().trim().min(10, "Description is too short").max(8000),
  responsibilities: listField,
  requirements: listField,
  benefits: listField,
  isPublished: z.coerce.boolean().optional().default(false),
});

export type JobInput = z.infer<typeof jobInputSchema>;

export const jobFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
  sort: z.enum(["createdAt", "title"]).optional(),
  order: z.enum(["asc", "desc"]).optional(),
  search: z.string().trim().max(200).optional(),
  department: z.string().trim().max(80).optional(),
  employmentType: employmentEnum.optional(),
  experienceLevel: experienceEnum.optional(),
  workMode: workModeEnum.optional(),
  // Admin lifecycle view: published | draft | closed | archived
  view: z.enum(["published", "draft", "closed", "archived"]).optional(),
});

export type JobFilterInput = z.infer<typeof jobFilterSchema>;
