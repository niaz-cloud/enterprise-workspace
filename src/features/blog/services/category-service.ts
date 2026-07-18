import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { categoryRepository } from "@/features/blog/repository/category-repository";
import { slugify } from "@/features/blog/lib/slug";
import { logActivity, BLOG_ENTITY, BLOG_ACTION } from "@/features/blog/lib/activity";
import type { CategoryInput } from "@/features/blog/validation/schemas";

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "category";
  let slug = root;
  let n = 1;
  while (await categoryRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

export const categoryService = {
  list() {
    return categoryRepository.list();
  },

  getBySlug(slug: string) {
    return categoryRepository.findBySlug(slug);
  },

  async create(input: CategoryInput, userId: string) {
    const slug = await uniqueSlug(slugify(input.name));
    return db.$transaction(async (tx) => {
      const category = await categoryRepository.create(tx, {
        name: input.name,
        slug,
        description: input.description || null,
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.CATEGORY,
        entityId: category.id,
        action: BLOG_ACTION.CATEGORY_CREATED,
        userId,
        metadata: { name: input.name },
      });
      return category;
    });
  },

  async update(id: string, input: CategoryInput, userId: string) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw ApiError.notFound("Category not found");
    await db.$transaction(async (tx) => {
      await categoryRepository.update(tx, id, {
        name: input.name,
        description: input.description || null,
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.CATEGORY,
        entityId: id,
        action: BLOG_ACTION.CATEGORY_UPDATED,
        userId,
      });
    });
  },

  async delete(id: string, userId: string) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw ApiError.notFound("Category not found");
    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: BLOG_ENTITY.CATEGORY,
        entityId: id,
        action: BLOG_ACTION.CATEGORY_DELETED,
        userId,
        metadata: { name: existing.name },
      });
      await categoryRepository.delete(tx, id);
    });
  },
};
