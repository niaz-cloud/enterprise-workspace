import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { authorRepository } from "@/features/blog/repository/author-repository";
import { slugify } from "@/features/blog/lib/slug";
import { logActivity, BLOG_ENTITY, BLOG_ACTION } from "@/features/blog/lib/activity";
import type { AuthorInput } from "@/features/blog/validation/schemas";

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "author";
  let slug = root;
  let n = 1;
  while (await authorRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

const clean = (v?: string | null) => (v && v.trim() ? v.trim() : null);

export const authorService = {
  list() {
    return authorRepository.list();
  },

  getById(id: string) {
    return authorRepository.findById(id);
  },

  async create(input: AuthorInput, userId: string) {
    const slug = await uniqueSlug(slugify(input.name));
    return db.$transaction(async (tx) => {
      const author = await authorRepository.create(tx, {
        name: input.name,
        slug,
        position: clean(input.position),
        bio: clean(input.bio),
        email: clean(input.email),
        linkedin: clean(input.linkedin),
        github: clean(input.github),
        photoMediaId: input.photoMediaId ?? null,
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.AUTHOR,
        entityId: author.id,
        action: BLOG_ACTION.AUTHOR_CREATED,
        userId,
        metadata: { name: input.name },
      });
      return author;
    });
  },

  async update(id: string, input: AuthorInput, userId: string) {
    const existing = await authorRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Author not found");
    await db.$transaction(async (tx) => {
      await authorRepository.update(tx, id, {
        name: input.name,
        position: clean(input.position),
        bio: clean(input.bio),
        email: clean(input.email),
        linkedin: clean(input.linkedin),
        github: clean(input.github),
        photoMediaId: input.photoMediaId ?? null,
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.AUTHOR,
        entityId: id,
        action: BLOG_ACTION.AUTHOR_UPDATED,
        userId,
      });
    });
  },

  async delete(id: string, userId: string) {
    const existing = await authorRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Author not found");
    // Posts keep their byline nulled (SET NULL) rather than being deleted.
    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: BLOG_ENTITY.AUTHOR,
        entityId: id,
        action: BLOG_ACTION.AUTHOR_DELETED,
        userId,
        metadata: { name: existing.name },
      });
      await authorRepository.delete(tx, id);
    });
  },
};
