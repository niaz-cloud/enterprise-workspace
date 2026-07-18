import { z } from "zod";

import { BLOCK_TYPES } from "@/features/blog/lib/blocks";

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only")
  .max(140);

/* ------------------------------ Blocks ------------------------------ */

export const blockSchema = z.object({
  id: z.string().trim().min(1).max(60),
  type: z.enum(BLOCK_TYPES as [string, ...string[]]),
  data: z.record(z.string(), z.unknown()),
});
export const blocksSchema = z.array(blockSchema).max(400);

/* ------------------------------- Posts ------------------------------ */

export const createPostSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  slug: slugField.optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
});

export const updatePostSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  slug: slugField,
  excerpt: z.string().trim().max(500).optional().or(z.literal("")),
  content: blocksSchema,
  featuredImageId: z.string().trim().max(60).nullable().optional(),
  authorId: z.string().trim().max(60).nullable().optional(),
  categoryIds: z.array(z.string().trim().min(1)).max(20).optional().default([]),
  tagIds: z.array(z.string().trim().min(1)).max(50).optional().default([]),
  isFeatured: z.coerce.boolean().optional().default(false),
});
export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export const publishPostSchema = z.object({
  // ISO datetime; when in the future the post is SCHEDULED, otherwise PUBLISHED.
  publishedAt: z.string().trim().max(40).optional(),
});

export const postFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().max(200).optional(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).optional(),
  categoryId: z.string().trim().max(60).optional(),
  tagId: z.string().trim().max(60).optional(),
  authorId: z.string().trim().max(60).optional(),
});
export type PostFilterInput = z.infer<typeof postFilterSchema>;

/* -------------------------------- SEO ------------------------------- */

export const blogSeoSchema = z.object({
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
export type BlogSeoInput = z.infer<typeof blogSeoSchema>;

/* ----------------------------- Taxonomy ----------------------------- */

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  description: z.string().trim().max(300).optional().or(z.literal("")),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
});

/* ------------------------------ Authors ----------------------------- */

export const authorSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  position: z.string().trim().max(120).optional().or(z.literal("")),
  bio: z.string().trim().max(1500).optional().or(z.literal("")),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  linkedin: z.string().trim().max(300).optional().or(z.literal("")),
  github: z.string().trim().max(300).optional().or(z.literal("")),
  photoMediaId: z.string().trim().max(60).nullable().optional(),
});
export type AuthorInput = z.infer<typeof authorSchema>;
