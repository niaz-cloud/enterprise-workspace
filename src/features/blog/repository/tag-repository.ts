import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { TagModel } from "@/features/blog/types";

export const tagRepository = {
  async list(): Promise<TagModel[]> {
    const rows = await db.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    });
    return rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, postCount: r._count.posts }));
  },

  findById(id: string) {
    return db.tag.findUnique({ where: { id } });
  },

  findBySlug(slug: string) {
    return db.tag.findUnique({ where: { slug } });
  },

  create(client: Prisma.TransactionClient, data: Prisma.TagCreateInput) {
    return client.tag.create({ data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.tag.delete({ where: { id } });
  },

  /** Resolve tag names to ids, creating any that don't exist. */
  async upsertMany(
    client: Prisma.TransactionClient,
    tags: { name: string; slug: string }[]
  ): Promise<string[]> {
    const ids: string[] = [];
    for (const t of tags) {
      const row = await client.tag.upsert({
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
