import { z } from "zod";

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  source: z.string().trim().max(120).optional().default("Website blog"),
});

export const newsletterFilterSchema = z.object({
  search: z.string().trim().max(254).optional(),
  status: z.enum(["ACTIVE", "UNSUBSCRIBED"]).optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
});

export const newsletterStatusSchema = z.object({
  status: z.enum(["ACTIVE", "UNSUBSCRIBED"]),
});

export type NewsletterFilterInput = z.infer<typeof newsletterFilterSchema>;
