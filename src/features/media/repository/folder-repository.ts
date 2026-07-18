import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { MediaFolderModel } from "@/features/media/types";

export const folderRepository = {
  async list(): Promise<MediaFolderModel[]> {
    const rows = await db.mediaFolder.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { media: { where: { deletedAt: null } } } } },
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      parentId: r.parentId,
      mediaCount: r._count.media,
    }));
  },

  findById(id: string) {
    return db.mediaFolder.findUnique({ where: { id } });
  },

  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.mediaFolder.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  create(client: Prisma.TransactionClient, data: Prisma.MediaFolderCreateInput) {
    return client.mediaFolder.create({ data });
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.MediaFolderUpdateInput) {
    return client.mediaFolder.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.mediaFolder.delete({ where: { id } });
  },
};
