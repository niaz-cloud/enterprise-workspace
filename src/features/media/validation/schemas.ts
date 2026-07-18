import { z } from "zod";

export const MEDIA_FILTERS = [
  "all",
  "images",
  "documents",
  "pdf",
  "video",
  "unused",
  "used",
  "recent",
] as const;
export type MediaFilterKey = (typeof MEDIA_FILTERS)[number];

export const mediaFilterSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().max(200).optional(),
  filter: z.enum(MEDIA_FILTERS).optional(),
  folderId: z.string().trim().max(60).optional(),
  tag: z.string().trim().max(80).optional(),
  uploaderId: z.string().trim().max(60).optional(),
  dateFrom: z.string().trim().max(40).optional(),
  dateTo: z.string().trim().max(40).optional(),
  trashed: z.coerce.boolean().optional(),
});
export type MediaFilterInput = z.infer<typeof mediaFilterSchema>;

export const updateMediaSchema = z.object({
  filename: z.string().trim().min(1, "Filename is required").max(200).optional(),
  alt: z.string().trim().max(500).optional(),
  caption: z.string().trim().max(1000).optional(),
});
export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;

export const moveMediaSchema = z.object({
  folderId: z.string().trim().min(1).nullable(),
});

export const setMediaTagsSchema = z.object({
  tags: z.array(z.string().trim().min(1).max(60)).max(30),
});

export const createFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required").max(80),
  parentId: z.string().trim().min(1).nullable().optional(),
});
export type CreateFolderInput = z.infer<typeof createFolderSchema>;

export const renameFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required").max(80),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(1, "Tag name is required").max(60),
});

export const setUsageSchema = z.object({
  mediaId: z.string().trim().min(1).nullable(),
  entityType: z.string().trim().min(1).max(60),
  entityId: z.string().trim().min(1).max(60),
  field: z.string().trim().max(60).optional(),
});
export type SetUsageInput = z.infer<typeof setUsageSchema>;
