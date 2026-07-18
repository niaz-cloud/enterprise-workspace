import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { tagRepository } from "@/features/media/repository/tag-repository";
import { slugify } from "@/features/media/lib/slug";
import { logActivity, MEDIA_ENTITY, MEDIA_ACTION } from "@/features/media/lib/activity";

export const tagService = {
  list() {
    return tagRepository.list();
  },

  async create(name: string, userId: string) {
    const slug = slugify(name);
    if (!slug) throw ApiError.badRequest("Invalid tag name.");
    const existing = await tagRepository.findBySlug(slug);
    if (existing) return existing;

    return db.$transaction(async (tx) => {
      const tag = await tagRepository.create(tx, { name, slug });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.TAG,
        entityId: tag.id,
        action: MEDIA_ACTION.TAG_CREATED,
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
        entity: MEDIA_ENTITY.TAG,
        entityId: id,
        action: MEDIA_ACTION.TAG_DELETED,
        userId,
        metadata: { name: existing.name },
      });
      await tagRepository.delete(tx, id);
    });
  },
};
