import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { CategoryModel } from "@/features/blog/types";

export const categoryRepository = {
  async list(): Promise<CategoryModel[]> {
    const rows = await db.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      postCount: r._count.posts,
    }));
  },

  findById(id: string) {
    return db.category.findUnique({ where: { id } });
  },

  findBySlug(slug: string) {
    return db.category.findUnique({ where: { slug } });
  },

  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.category.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  create(client: Prisma.TransactionClient, data: Prisma.CategoryCreateInput) {
    return client.category.create({ data });
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.CategoryUpdateInput) {
    return client.category.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.category.delete({ where: { id } });
  },
};
