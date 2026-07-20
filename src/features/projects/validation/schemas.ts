import { z } from "zod";

/* ------------------------------ helpers ------------------------------ */
const optStr = (max = 500) =>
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

const CLIENT_STATUS = ["PROSPECT", "ACTIVE", "INACTIVE", "ARCHIVED"] as const;
const PROJECT_STATUS = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED", "ARCHIVED"] as const;
const PRIORITY = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
const TASK_STATUS = ["BACKLOG", "TODO", "IN_PROGRESS", "CODE_REVIEW", "QA", "DONE"] as const;
const SPRINT_STATUS = ["PLANNED", "ACTIVE", "COMPLETED"] as const;
const MILESTONE_STATUS = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;
const MEMBER_ROLE = ["PROJECT_MANAGER", "TEAM_LEAD", "DEVELOPER", "QA", "DESIGNER", "BUSINESS_ANALYST"] as const;

/* ------------------------------ Client ------------------------------- */
export const clientSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(160),
  industry: optStr(80),
  contactPerson: optStr(120),
  email: optEmail(),
  phone: optStr(60),
  website: optStr(200),
  country: optStr(80),
  address: optStr(300),
  logoUrl: optStr(400),
  notes: optStr(2000),
  status: z.enum(CLIENT_STATUS).default("PROSPECT"),
  // Public "Trusted by" homepage showcase
  shortDescription: optStr(500),
  displayOrder: z.coerce.number().int().min(0).max(100000).optional().transform((v) => v ?? 0),
  showOnHomepage: z.coerce.boolean().optional().transform((v) => !!v),
  published: z.coerce.boolean().optional().transform((v) => v !== false),
});
export type ClientInput = z.infer<typeof clientSchema>;

export const clientFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(50).optional(),
  search: z.string().trim().max(200).optional(),
  status: z.enum(CLIENT_STATUS).optional(),
  archived: z.enum(["true", "false"]).optional(),
});
export type ClientFilterInput = z.infer<typeof clientFilterSchema>;

/* ------------------------------ Project ------------------------------ */
export const projectSchema = z.object({
  clientId: z.string().trim().min(1, "Select a client"),
  name: z.string().trim().min(1, "Project name is required").max(160),
  description: optStr(4000),
  status: z.enum(PROJECT_STATUS).default("PLANNING"),
  priority: z.enum(PRIORITY).default("MEDIUM"),
  budget: z.coerce.number().int().min(0).max(1_000_000_000).optional().transform((v) => (v === undefined || Number.isNaN(v) ? null : v)),
  currency: z.string().trim().min(1).max(10).default("USD"),
  startDate: optDate(),
  endDate: optDate(),
  estimatedCompletion: optDate(),
  progress: z.coerce.number().int().min(0).max(100).optional().transform((v) => v ?? 0),
  managerId: z.string().trim().max(60).optional().transform((v) => (v && v.length ? v : null)),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const projectFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(50).optional(),
  search: z.string().trim().max(200).optional(),
  status: z.enum(PROJECT_STATUS).optional(),
  priority: z.enum(PRIORITY).optional(),
  clientId: z.string().trim().max(60).optional(),
  archived: z.enum(["true", "false"]).optional(),
});
export type ProjectFilterInput = z.infer<typeof projectFilterSchema>;

/* ------------------------------ Members ------------------------------ */
export const memberSchema = z.object({
  userId: z.string().trim().min(1),
  role: z.enum(MEMBER_ROLE).default("DEVELOPER"),
});

/* ------------------------------ Sprint ------------------------------- */
export const sprintSchema = z.object({
  name: z.string().trim().min(1, "Sprint name is required").max(120),
  goal: optStr(500),
  startDate: optDate(),
  endDate: optDate(),
  status: z.enum(SPRINT_STATUS).default("PLANNED"),
});
export type SprintInput = z.infer<typeof sprintSchema>;

/* ------------------------------ Milestone ---------------------------- */
export const milestoneSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: optStr(1000),
  dueDate: optDate(),
  status: z.enum(MILESTONE_STATUS).default("PENDING"),
});
export type MilestoneInput = z.infer<typeof milestoneSchema>;

/* ------------------------------ Task --------------------------------- */
export const taskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: optStr(6000),
  status: z.enum(TASK_STATUS).default("BACKLOG"),
  priority: z.enum(PRIORITY).default("MEDIUM"),
  storyPoints: z.coerce.number().int().min(0).max(100).optional().transform((v) => (v === undefined || Number.isNaN(v) ? null : v)),
  startDate: optDate(),
  dueDate: optDate(),
  estimatedHours: z.coerce.number().min(0).max(10000).optional().transform((v) => (v === undefined || Number.isNaN(v) ? null : v)),
  actualHours: z.coerce.number().min(0).max(10000).optional().transform((v) => (v === undefined || Number.isNaN(v) ? null : v)),
  assigneeId: z.string().trim().max(60).optional().transform((v) => (v && v.length ? v : null)),
  sprintId: z.string().trim().max(60).optional().transform((v) => (v && v.length ? v : null)),
  labels: z.array(z.string().trim().min(1).max(40)).max(20).optional().transform((v) => v ?? []),
});
export type TaskInput = z.infer<typeof taskSchema>;

export const taskFilterSchema = z.object({
  search: z.string().trim().max(200).optional(),
  status: z.enum(TASK_STATUS).optional(),
  priority: z.enum(PRIORITY).optional(),
  assigneeId: z.string().trim().max(60).optional(),
  sprintId: z.string().trim().max(60).optional(),
});
export type TaskFilterInput = z.infer<typeof taskFilterSchema>;

export const moveTaskSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(TASK_STATUS),
  boardOrder: z.coerce.number().int().min(0).max(100000),
});

export const commentSchema = z.object({ body: z.string().trim().min(1, "Comment cannot be empty").max(4000) });

export const checklistSchema = z.object({
  items: z
    .array(z.object({ id: z.string(), text: z.string().trim().max(300), done: z.coerce.boolean() }))
    .max(50),
});

/* ---------------------------- Time entry ----------------------------- */
export const timeEntrySchema = z.object({
  taskId: z.string().trim().max(60).optional().transform((v) => (v && v.length ? v : null)),
  minutes: z.coerce.number().int().min(1, "Enter minutes").max(100000),
  spentOn: optDate(),
  billable: z.coerce.boolean().optional().transform((v) => (v === undefined ? true : v)),
  note: optStr(500),
});
export type TimeEntryInput = z.infer<typeof timeEntrySchema>;
