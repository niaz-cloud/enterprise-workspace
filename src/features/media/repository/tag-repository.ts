import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { MediaTagModel } from "@/features/media/types";

export const tagRepository = {
  async list(): Promise<MediaTagModel[]> {
    return db.mediaTag.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    });
  },

  findBySlug(slug: string) {
    return db.mediaTag.findUnique({ where: { slug } });
  },

  findById(id: string) {
    return db.mediaTag.findUnique({ where: { id } });
  },

  create(client: Prisma.TransactionClient, data: Prisma.MediaTagCreateInput) {
    return client.mediaTag.create({ data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.mediaTag.delete({ where: { id } });
  },

  /** Resolves tag names to ids, creating any that don't exist yet. */
  async upsertMany(
    client: Prisma.TransactionClient,
    tags: { name: string; slug: string }[]
  ): Promise<string[]> {
    const ids: string[] = [];
    for (const t of tags) {
      const row = await client.mediaTag.upsert({
        where: { slug: t.slug },
        update: {},
        create: { name: t.name, slug: t.slug },
        select: { id: true },
      });
      ids.push(row.id);
    }
    return ids;
  },
};
