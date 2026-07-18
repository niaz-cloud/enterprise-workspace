import type { MediaKind } from "@/generated/prisma/client";

export type { MediaKind };

export type MediaTagModel = {
  id: string;
  name: string;
  slug: string;
};

export type MediaFolderModel = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  mediaCount: number;
};

export type MediaUploader = {
  id: string;
  name: string;
} | null;

/** Full media asset as consumed by the admin UI and pickers. */
export type MediaModel = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  extension: string;
  kind: MediaKind;
  width: number | null;
  height: number | null;
  size: number;
  alt: string | null;
  caption: string | null;
  provider: string;
  cloudinaryId: string;
  secureUrl: string;
  thumbnailUrl: string | null;
  folderId: string | null;
  uploadedBy: MediaUploader;
  tags: MediaTagModel[];
  usageCount: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type MediaUsageModel = {
  id: string;
  entityType: string;
  entityId: string;
  field: string | null;
  createdAt: Date;
};

/** Lightweight shape returned to the CMS media picker. */
export type MediaPickerItem = {
  id: string;
  kind: MediaKind;
  secureUrl: string;
  thumbnailUrl: string | null;
  originalName: string;
  alt: string | null;
};
