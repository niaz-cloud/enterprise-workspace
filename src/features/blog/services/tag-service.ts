import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { tagRepository } from "@/features/blog/repository/tag-repository";
import { slugify } from "@/features/blog/lib/slug";
import { logActivity, BLOG_ENTITY, BLOG_ACTION } from "@/features/blog/lib/activity";

export const tagService = {
  list() {
    return tagRepository.list();
  },

  getBySlug(slug: string) {
    return tagRepository.findBySlug(slug);
  },

  async create(name: string, userId: string) {
    const slug = slugify(name);
    if (!slug) throw ApiError.badRequest("Invalid tag name.");
    const existing = await tagRepository.findBySlug(slug);
    if (existing) return existing;
    return db.$transaction(async (tx) => {
      const tag = await tagRepository.create(tx, { name, slug });
      await logActivity(tx, {
        entity: BLOG_ENTITY.TAG,
        entityId: tag.id,
        action: BLOG_ACTION.TAG_CREATED,
        userId,
        metadata: { name },
      });
      return tag;
    });
  },

  async delete(id: string, userId: string) {
    const existing = await tagRepository.findById(id);
    if (!existing) throw ApiError.notFound("Tag not found");
    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: BLOG_ENTITY.TAG,
        entityId: id,
        action: BLOG_ACTION.TAG_DELETED,
        userId,
        metadata: { name: existing.name },
      });
      await tagRepository.delete(tx, id);
    });
  },
};
