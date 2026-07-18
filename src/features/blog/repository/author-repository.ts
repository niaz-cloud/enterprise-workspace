import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { AuthorModel } from "@/features/blog/types";
import { getMediaUrlMap } from "@/features/blog/repository/media-lookup";

function toModel(
  row: {
    id: string;
    name: string;
    slug: string;
    position: string | null;
    bio: string | null;
    email: string | null;
    linkedin: string | null;
    github: string | null;
    photoMediaId: string | null;
  },
  photoUrl: string | null,
  postCount?: number
): AuthorModel {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    position: row.position,
    bio: row.bio,
    email: row.email,
    linkedin: row.linkedin,
    github: row.github,
    photoMediaId: row.photoMediaId,
    photoUrl,
    postCount,
  };
}

export const authorRepository = {
  async list(): Promise<AuthorModel[]> {
    const rows = await db.author.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    });
    const urls = await getMediaUrlMap(rows.map((r) => r.photoMediaId));
    return rows.map((r) => toModel(r, r.photoMediaId ? urls.get(r.photoMediaId) ?? null : null, r._count.posts));
  },

  async findById(id: string): Promise<AuthorModel | null> {
    const row = await db.author.findUnique({ where: { id } });
    if (!row) return null;
    const urls = await getMediaUrlMap([row.photoMediaId]);
    return toModel(row, row.photoMediaId ? urls.get(row.photoMediaId) ?? null : null);
  },

  findRawById(id: string) {
    return db.author.findUnique({ where: { id } });
  },

  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.author.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  create(client: Prisma.TransactionClient, data: Prisma.AuthorCreateInput) {
    return client.author.create({ data });
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.AuthorUpdateInput) {
    return client.author.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.author.delete({ where: { id } });
  },
};
