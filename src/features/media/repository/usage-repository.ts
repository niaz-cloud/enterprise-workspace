import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const usageRepository = {
  /**
   * Point a single (entityType, entityId, field) reference at a media asset,
   * replacing whatever it referenced before. Used by CMS integration points so
   * "usage" and the "unused files" filter stay accurate.
   */
  async setForField(
    client: Prisma.TransactionClient,
    params: { mediaId: string; entityType: string; entityId: string; field: string | null }
  ) {
    await client.mediaUsage.deleteMany({
      where: { entityType: params.entityType, entityId: params.entityId, field: params.field },
    });
    await client.mediaUsage.create({
      data: {
        mediaId: params.mediaId,
        entityType: params.entityType,
        entityId: params.entityId,
        field: params.field,
      },
    });
  },

  clearForField(
    client: Prisma.TransactionClient,
    params: { entityType: string; entityId: string; field: string | null }
  ) {
    return client.mediaUsage.deleteMany({
      where: { entityType: params.entityType, entityId: params.entityId, field: params.field },
    });
  },

  create(client: Prisma.TransactionClient, data: Prisma.MediaUsageCreateInput) {
    return client.mediaUsage.create({ data });
  },

  listForMedia(mediaId: string) {
    return db.mediaUsage.findMany({ where: { mediaId }, orderBy: { createdAt: "desc" } });
  },

  countForMedia(mediaId: string) {
    return db.mediaUsage.count({ where: { mediaId } });
  },
};
