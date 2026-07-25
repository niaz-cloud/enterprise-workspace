import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma, BlogStatus } from "@/generated/prisma/client";
import { postRepository } from "@/features/blog/repository/post-repository";
import { slugify } from "@/features/blog/lib/slug";
import { asBlocks, blocksToText } from "@/features/blog/lib/content";
import { readingTimeFromText } from "@/features/blog/lib/reading-time";
import { logActivity, BLOG_ENTITY, BLOG_ACTION } from "@/features/blog/lib/activity";
import { notificationTriggers } from "@/features/notifications/triggers";
import type {
  UpdatePostInput,
  PostFilterInput,
  BlogSeoInput,
} from "@/features/blog/validation/schemas";

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "post";
  let slug = root;
  let n = 1;
  while (await postRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

export const postService = {
  listPosts(filter: PostFilterInput) {
    return postRepository.list(filter);
  },
  getPost(id: string) {
    return postRepository.findById(id);
  },
  stats() {
    return postRepository.stats();
  },
  /** Rich metrics for the admin Knowledge Center dashboard. */
  dashboard() {
    return postRepository.dashboard();
  },

  /* ------------------------------ Public ----------------------------- */
  listPublished(filter?: Parameters<typeof postRepository.listPublished>[0]) {
    return postRepository.listPublished(filter);
  },
  listFeatured(take?: number) {
    return postRepository.listFeatured(take);
  },
  getPublishedBySlug(slug: string) {
    return postRepository.getPublishedBySlug(slug);
  },
  getSeoBySlug(slug: string) {
    return postRepository.getSeoBySlug(slug);
  },
  listPublishedSlugs() {
    return postRepository.listPublishedSlugs();
  },
  revalidationInfo(id: string) {
    return postRepository.revalidationInfo(id);
  },
  async listRelated(postId: string, take = 3) {
    const [cats, tags] = await Promise.all([
      postRepository.categoryIdsFor(postId),
      postRepository.tagIdsFor(postId),
    ]);
    return postRepository.listRelated(
      postId,
      cats.map((c) => c.categoryId),
      tags.map((t) => t.tagId),
      take
    );
  },
  /** Full-site public search (title/excerpt/category/tag/author). */
  search(query: string, filter?: { page?: number; pageSize?: number }) {
    return postRepository.search(query, filter);
  },
  recordView(postId: string, ipHash: string | null) {
    return postRepository.recordView(postId, ipHash).catch(() => null);
  },
  /** Records a view from the public beacon, resolving the post by slug. */
  async recordViewBySlug(slug: string, ipHash: string | null) {
    const id = await postRepository.findPublishedIdBySlug(slug);
    if (!id) return null;
    return postRepository.recordView(id, ipHash).catch(() => null);
  },

  /* ------------------------------ Create ----------------------------- */
  async createPost(input: { title: string; slug?: string }, userId: string) {
    const slug = await uniqueSlug(input.slug ?? slugify(input.title));
    return db.$transaction(async (tx) => {
      const created = await postRepository.create(tx, {
        title: input.title,
        slug,
        content: [] as unknown as Prisma.InputJsonValue,
        status: "DRAFT",
        readingTime: 1,
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: created.id,
        action: BLOG_ACTION.POST_CREATED,
        userId,
        metadata: { title: created.title },
      });
      return created;
    });
  },

  /* ------------------------------ Update ----------------------------- */
  async updatePost(id: string, input: UpdatePostInput, userId: string) {
    const existing = await postRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Post not found");

    const slug = input.slug && input.slug !== existing.slug ? await uniqueSlug(input.slug, id) : existing.slug;
    const blocks = asBlocks(input.content);
    const readingTime = readingTimeFromText(blocksToText(blocks));

    return db.$transaction(async (tx) => {
      // Snapshot the previous version before overwriting.
      await postRepository.createRevision(tx, {
        post: { connect: { id } },
        title: existing.title,
        excerpt: existing.excerpt,
        content: (existing.content ?? []) as Prisma.InputJsonValue,
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      });

      const data: Prisma.BlogPostUpdateInput = {
        title: input.title,
        slug,
        excerpt: input.excerpt || null,
        content: input.content as unknown as Prisma.InputJsonValue,
        featuredImageId: input.featuredImageId ?? null,
        isFeatured: input.isFeatured ?? false,
        readingTime,
        author: input.authorId ? { connect: { id: input.authorId } } : { disconnect: true },
      };
      const updated = await postRepository.update(tx, id, data);
      await postRepository.setCategories(tx, id, input.categoryIds ?? []);
      await postRepository.setTags(tx, id, input.tagIds ?? []);
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: id,
        action: BLOG_ACTION.POST_UPDATED,
        userId,
      });
      return updated;
    });
  },

  /* ---------------------------- Lifecycle ---------------------------- */
  async publish(id: string, whenIso: string | undefined, userId: string) {
    const existing = await postRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Post not found");

    const now = new Date();
    const when = whenIso ? new Date(whenIso) : now;
    if (Number.isNaN(when.getTime())) throw ApiError.badRequest("Invalid publish date.");
    const scheduled = when.getTime() > now.getTime();
    const status: BlogStatus = scheduled ? "SCHEDULED" : "PUBLISHED";

    await db.$transaction(async (tx) => {
      await postRepository.update(tx, id, { status, publishedAt: when });
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: id,
        action: scheduled ? BLOG_ACTION.POST_SCHEDULED : BLOG_ACTION.POST_PUBLISHED,
        userId,
        metadata: scheduled ? { publishedAt: when.toISOString() } : undefined,
      });
    });

    void notificationTriggers.blogPostPublished({
      postId: id,
      title: existing.title,
      scheduled,
      actorId: userId,
    });
    return { status };
  },

  async setStatus(id: string, status: BlogStatus, userId: string) {
    const existing = await postRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Post not found");

    const action =
      status === "ARCHIVED"
        ? BLOG_ACTION.POST_ARCHIVED
        : existing.status === "ARCHIVED"
          ? BLOG_ACTION.POST_RESTORED
          : BLOG_ACTION.POST_UNPUBLISHED;

    const data: Prisma.BlogPostUpdateInput = { status };
    if (status === "DRAFT") data.publishedAt = null;

    await db.$transaction(async (tx) => {
      await postRepository.update(tx, id, data);
      await logActivity(tx, { entity: BLOG_ENTITY.POST, entityId: id, action, userId });
    });
  },

  async duplicate(id: string, userId: string) {
    const source = await postRepository.findById(id);
    if (!source) throw ApiError.notFound("Post not found");
    const slug = await uniqueSlug(slugify(`${source.slug}-copy`));

    return db.$transaction(async (tx) => {
      const created = await postRepository.create(tx, {
        title: `${source.title} (Copy)`,
        slug,
        excerpt: source.excerpt,
        content: source.content as unknown as Prisma.InputJsonValue,
        featuredImageId: source.featuredImageId,
        status: "DRAFT",
        readingTime: source.readingTime,
        isFeatured: false,
        ...(source.authorId ? { author: { connect: { id: source.authorId } } } : {}),
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      });
      await postRepository.setCategories(tx, created.id, source.categoryIds);
      await postRepository.setTags(tx, created.id, source.tagIds);
      if (source.seo) {
        await postRepository.upsertSeo(tx, created.id, {
          title: source.seo.title,
          description: source.seo.description,
          keywords: source.seo.keywords,
          canonical: source.seo.canonical,
          ogTitle: source.seo.ogTitle,
          ogDescription: source.seo.ogDescription,
          ogImageUrl: source.seo.ogImageUrl,
          twitterCard: source.seo.twitterCard,
          robots: source.seo.robots,
        });
      }
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: created.id,
        action: BLOG_ACTION.POST_DUPLICATED,
        userId,
        metadata: { sourceId: id },
      });
      return created;
    });
  },

  async deletePost(id: string, userId: string) {
    const existing = await postRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Post not found");
    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: id,
        action: BLOG_ACTION.POST_DELETED,
        userId,
        metadata: { title: existing.title },
      });
      await postRepository.delete(tx, id);
    });
  },

  /* -------------------------------- SEO ------------------------------ */
  async updateSeo(postId: string, input: BlogSeoInput, userId: string) {
    const existing = await postRepository.findRawById(postId);
    if (!existing) throw ApiError.notFound("Post not found");
    const clean = (v?: string) => (v && v.trim() ? v.trim() : null);
    await db.$transaction(async (tx) => {
      await postRepository.upsertSeo(tx, postId, {
        title: clean(input.title),
        description: clean(input.description),
        keywords: input.keywords ?? [],
        canonical: clean(input.canonical),
        ogTitle: clean(input.ogTitle),
        ogDescription: clean(input.ogDescription),
        ogImageUrl: clean(input.ogImageUrl),
        twitterCard: clean(input.twitterCard),
        robots: clean(input.robots),
      });
      await logActivity(tx, {
        entity: BLOG_ENTITY.POST,
        entityId: postId,
        action: BLOG_ACTION.SEO_UPDATED,
        userId,
      });
    });
  },
};
