import { z } from "zod";

import { getSectionDefinition, SECTION_TYPES } from "@/features/cms/lib/sections";

/* --------------------------- Section content --------------------------- */

function fieldSchema(field: {
  type: string;
  fields?: { key: string }[];
}): z.ZodTypeAny {
  switch (field.type) {
    case "text":
    case "textarea":
    case "richtext":
    case "image":
      return z.string().max(20000).optional().default("");
    case "list":
      return z.array(z.string().max(4000)).max(200).optional().default([]);
    case "repeater": {
      const shape: Record<string, z.ZodTypeAny> = {};
      for (const sub of field.fields ?? []) {
        shape[sub.key] = z.string().max(20000).optional().default("");
      }
      return z.array(z.object(shape)).max(100).optional().default([]);
    }
    default:
      return z.unknown();
  }
}

export function buildContentSchema(type: string): z.ZodTypeAny {
  const def = getSectionDefinition(type);
  if (!def) return z.record(z.string(), z.unknown());
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of def.fields) shape[field.key] = fieldSchema(field);
  return z.object(shape);
}

export function validateSectionContent(type: string, content: unknown): Record<string, unknown> {
  return buildContentSchema(type).parse(content ?? {}) as Record<string, unknown>;
}

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only")
  .max(120);

/* ------------------------------ Pages ------------------------------ */

export const createPageSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: slugField
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
});

export const updatePageSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: slugField,
});

export const pageFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
  search: z.string().trim().max(200).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});
export type PageFilterInput = z.infer<typeof pageFilterSchema>;

export const addSectionSchema = z.object({
  type: z.enum(SECTION_TYPES as [string, ...string[]]),
});

export const updateSectionSchema = z.object({
  content: z.record(z.string(), z.unknown()),
});

/* ------------------------------ SEO ------------------------------ */

export const seoSchema = z.object({
  title: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  keywords: z.array(z.string().max(80)).max(30).optional().default([]),
  canonical: z.string().trim().max(300).optional().or(z.literal("")),
  ogTitle: z.string().trim().max(200).optional().or(z.literal("")),
  ogDescription: z.string().trim().max(400).optional().or(z.literal("")),
  ogImageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  twitterCard: z.string().trim().max(60).optional().or(z.literal("")),
  robots: z.string().trim().max(120).optional().or(z.literal("")),
});
export type SeoInput = z.infer<typeof seoSchema>;

/* ---------------------------- Settings ---------------------------- */

export const settingsSchema = z.object({
  companyName: z.string().trim().min(1).max(160),
  legalName: z.string().trim().min(1).max(200),
  tagline: z.string().trim().max(300),
  description: z.string().trim().max(1000),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(60),
  address: z.string().trim().max(300),
  linkedin: z.string().trim().max(300).optional().or(z.literal("")),
  twitter: z.string().trim().max(300).optional().or(z.literal("")),
  github: z.string().trim().max(300).optional().or(z.literal("")),
  facebook: z.string().trim().max(300).optional().or(z.literal("")),
  instagram: z.string().trim().max(300).optional().or(z.literal("")),
  behance: z.string().trim().max(300).optional().or(z.literal("")),
  gaId: z.string().trim().max(60).optional().or(z.literal("")),
  gtmId: z.string().trim().max(60).optional().or(z.literal("")),
  footerTagline: z.string().trim().max(400).optional().or(z.literal("")),
  copyright: z.string().trim().max(200).optional().or(z.literal("")),
});
export type SettingsInput = z.infer<typeof settingsSchema>;
