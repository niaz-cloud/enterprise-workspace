import type { Prisma } from "@/generated/prisma/client";

export const MEDIA_ENTITY = {
  MEDIA: "Media",
  FOLDER: "MediaFolder",
  TAG: "MediaTag",
} as const;

export const MEDIA_ACTION = {
  UPLOADED: "media.uploaded",
  UPDATED: "media.updated",
  MOVED: "media.moved",
  REPLACED: "media.replaced",
  DELETED: "media.deleted",
  RESTORED: "media.restored",
  PURGED: "media.purged",
  FOLDER_CREATED: "media.folder_created",
  FOLDER_RENAMED: "media.folder_renamed",
  FOLDER_DELETED: "media.folder_deleted",
  TAG_CREATED: "media.tag_created",
  TAG_DELETED: "media.tag_deleted",
} as const;

export async function logActivity(
  client: Prisma.TransactionClient,
  input: {
    entity: string;
    entityId: string;
    action: string;
    userId?: string | null;
    metadata?: Prisma.InputJsonValue;
  }
) {
  await client.activityLog.create({
    data: {
      entity: input.entity,
      entityId: input.entityId,
      action: input.action,
      userId: input.userId ?? null,
      metadata: input.metadata,
    },
  });
}
