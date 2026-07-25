import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import { asBlocks } from "@/features/blog/lib/content";
import { getMediaUrl, getMediaUrlMap } from "@/features/blog/repository/media-lookup";
import type {
  PostListItem,
  PostModel,
  PublicPostSummary,
  PublicPost,
  BlogSeoModel,
  PostAuthorRef,
} from "@/features/blog/types";
import type { PostFilterInput } from "@/features/blog/validation/schemas";

const PAGE_SIZE_DEFAULT = 10;
const PAGE_SIZE_MAX = 100;

const seoSelect = {
  title: true,
  description: true,
  keywords: true,
  canonical: true,
  ogTitle: true,
  ogDescription: true,
  ogImageUrl: true,
  twitterCard: true,
  robots: true,
} satisfies Prisma.BlogSeoSelect;

type SeoRow = {
  title: string | null;
  description: string | null;
  keywords: string[];
  canonical: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  twitterCard: string | null;
  robots: string | null;
} | null;

function toSeo(row: SeoRow): BlogSeoModel | null {
  if (!row) return null;
  return {
    title: row.title,
    description: row.description,
    keywords: row.keywords ?? [],
    canonical: row.canonical,
    ogTitle: row.ogTitle,
    ogDescription: row.ogDescription,
    ogImageUrl: row.ogImageUrl,
    twitterCard: row.twitterCard,
    robots: row.robots,
  };
}

/** Posts are publicly visible once live: PUBLISHED/SCHEDULED with a past date. */
function publicWhere(): Prisma.BlogPostWhereInput {
  return { status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: new Date() } };
}

function authorRef(
  author: { id: string; name: string; slug: string; position: string | null; photoMediaId: string | null } | null,
  photoUrl: string | null
): PostAuthorRef {
  if (!author) return null;
  return { id: author.id, name: author.name, slug: author.slug, position: author.position, photoUrl };
}

export const postRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.BlogPostCreateInput) {
    return client.blogPost.create({ data });
  },
  update(client: Prisma.TransactionClient, id: string, data: Prisma.BlogPostUpdateInput) {
    return client.blogPost.update({ where: { id }, data });
  },
  delete(client: Prisma.TransactionClient, id: string) {
    return client.blogPost.delete({ where: { id } });
  },
  findRawById(id: string) {
    return db.blogPost.findUnique({ where: { id } });
  },
  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  async setCategories(client: Prisma.TransactionClient, postId: string, ids: string[]) {
    await client.postCategory.deleteMany({ where: { postId } });
    if (ids.length) {
      await client.postCategory.createMany({
        data: ids.map((categoryId) => ({ postId, categoryId })),
        skipDuplicates: true,
      });
    }
  },

  async setTags(client: Prisma.TransactionClient, postId: string, ids: string[]) {
    await client.postTag.deleteMany({ where: { postId } });
    if (ids.length) {
      await client.postTag.createMany({
        data: ids.map((tagId) => ({ postId, tagId })),
        skipDuplicates: true,
      });
    }
  },

  upsertSeo(client: Prisma.TransactionClient, postId: string, data: Omit<Prisma.BlogSeoCreateInput, "post">) {
    return client.blogSeo.upsert({
      where: { postId },
      update: data,
      create: { ...data, post: { connect: { id: postId } } },
    });
  },

  createRevision(client: Prisma.TransactionClient, data: Prisma.BlogRevisionCreateInput) {
    return client.blogRevision.create({ data });
  },

  countRevisions(postId: string) {
    return db.blogRevision.count({ where: { postId } });
  },

  /* ------------------------------ Admin ------------------------------ */

  async findById(id: string): Promise<PostModel | null> {
    const post = await db.blogPost.findUnique({
      where: { id },
      include: {
        seo: { select: seoSelect },
        categories: { select: { categoryId: true } },
        tags: { select: { tagId: true } },
      },
    });
    if (!post) return null;
    const featuredImageUrl = await getMediaUrl(post.featuredImageId);
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: asBlocks(post.content),
      featuredImageId: post.featuredImageId,
      featuredImageUrl,
      status: post.status,
      publishedAt: post.publishedAt,
      readingTime: post.readingTime,
      isFeatured: post.isFeatured,
      authorId: post.authorId,
      categoryIds: post.categories.map((c) => c.categoryId),
      tagIds: post.tags.map((t) => t.tagId),
      seo: toSeo(post.seo),
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  },

  async list(filter: PostFilterInput): Promise<Paginated<PostListItem>> {
    const where: Prisma.BlogPostWhereInput = {};
    if (filter.status) where.status = filter.status;
    if (filter.authorId) where.authorId = filter.authorId;
    if (filter.categoryId) where.categories = { some: { categoryId: filter.categoryId } };
    if (filter.tagId) where.tags = { some: { tagId: filter.tagId } };
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { slug: { contains: filter.search, mode: "insensitive" } },
        { excerpt: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: PAGE_SIZE_DEFAULT, maxPageSize: PAGE_SIZE_MAX }
    );

    const [rows, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take,
        include: {
          author: { select: { id: true, name: true, slug: true, position: true, photoMediaId: true } },
          categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
          _count: { select: { views: true } },
        },
      }),
      db.blogPost.count({ where }),
    ]);

    const photoUrls = await getMediaUrlMap(rows.map((r) => r.author?.photoMediaId));
    const items: PostListItem[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      status: r.status,
      isFeatured: r.isFeatured,
      publishedAt: r.publishedAt,
      readingTime: r.readingTime,
      author: authorRef(r.author, r.author?.photoMediaId ? photoUrls.get(r.author.photoMediaId) ?? null : null),
      categories: r.categories.map((c) => ({ id: c.category.id, name: c.category.name, slug: c.category.slug })),
      viewCount: r._count.views,
      updatedAt: r.updatedAt,
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  /* ------------------------------ Public ----------------------------- */

  async listPublished(
    filter: { page?: number; pageSize?: number; search?: string; categoryId?: string; tagId?: string; authorId?: string } = {}
  ): Promise<Paginated<PublicPostSummary>> {
    const where: Prisma.BlogPostWhereInput = { ...publicWhere() };
    if (filter.categoryId) where.categories = { some: { categoryId: filter.categoryId } };
    if (filter.tagId) where.tags = { some: { tagId: filter.tagId } };
    if (filter.authorId) where.authorId = filter.authorId;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { excerpt: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 9, maxPageSize: 48 }
    );

    const [rows, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip,
        take,
        include: {
          author: { select: { id: true, name: true, slug: true, position: true, photoMediaId: true } },
          categories: { include: { category: { select: { name: true, slug: true } } } },
        },
      }),
      db.blogPost.count({ where }),
    ]);

    const urls = await getMediaUrlMap([
      ...rows.map((r) => r.featuredImageId),
      ...rows.map((r) => r.author?.photoMediaId),
    ]);
    const items: PublicPostSummary[] = rows.map((r) => ({
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      featuredImageUrl: r.featuredImageId ? urls.get(r.featuredImageId) ?? null : null,
      readingTime: r.readingTime,
      publishedAt: r.publishedAt,
      isFeatured: r.isFeatured,
      author: authorRef(r.author, r.author?.photoMediaId ? urls.get(r.author.photoMediaId) ?? null : null),
      categories: r.categories.map((c) => ({ name: c.category.name, slug: c.category.slug })),
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  async listFeatured(take = 3): Promise<PublicPostSummary[]> {
    const rows = await db.blogPost.findMany({
      where: { ...publicWhere(), isFeatured: true },
      orderBy: { publishedAt: "desc" },
      take,
      include: {
        author: { select: { id: true, name: true, slug: true, position: true, photoMediaId: true } },
        categories: { include: { category: { select: { name: true, slug: true } } } },
      },
    });
    const urls = await getMediaUrlMap([
      ...rows.map((r) => r.featuredImageId),
      ...rows.map((r) => r.author?.photoMediaId),
    ]);
    return rows.map((r) => ({
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      featuredImageUrl: r.featuredImageId ? urls.get(r.featuredImageId) ?? null : null,
      readingTime: r.readingTime,
      publishedAt: r.publishedAt,
      isFeatured: r.isFeatured,
      author: authorRef(r.author, r.author?.photoMediaId ? urls.get(r.author.photoMediaId) ?? null : null),
      categories: r.categories.map((c) => ({ name: c.category.name, slug: c.category.slug })),
    }));
  },

  async getPublishedBySlug(slug: string): Promise<PublicPost | null> {
    const post = await db.blogPost.findFirst({
      where: { slug, ...publicWhere() },
      include: {
        author: true,
        seo: { select: seoSelect },
        categories: { include: { category: { select: { name: true, slug: true } } } },
        tags: { include: { tag: { select: { name: true, slug: true } } } },
      },
    });
    if (!post) return null;
    const urls = await getMediaUrlMap([post.featuredImageId, post.author?.photoMediaId]);
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: asBlocks(post.content),
      featuredImageUrl: post.featuredImageId ? urls.get(post.featuredImageId) ?? null : null,
      readingTime: post.readingTime,
      publishedAt: post.publishedAt,
      author: authorRef(post.author, post.author?.photoMediaId ? urls.get(post.author.photoMediaId) ?? null : null),
      authorBio: post.author?.bio ?? null,
      authorLinks: post.author
        ? { linkedin: post.author.linkedin, github: post.author.github, email: post.author.email }
        : null,
      categories: post.categories.map((c) => ({ name: c.category.name, slug: c.category.slug })),
      tags: post.tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
      seo: toSeo(post.seo),
    };
  },

  async getSeoBySlug(slug: string): Promise<{ title: string; excerpt: string | null; seo: BlogSeoModel | null } | null> {
    const post = await db.blogPost.findFirst({
      where: { slug, ...publicWhere() },
      select: { title: true, excerpt: true, seo: { select: seoSelect } },
    });
    if (!post) return null;
    return { title: post.title, excerpt: post.excerpt, seo: toSeo(post.seo) };
  },

  listPublishedSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
    return db.blogPost.findMany({ where: publicWhere(), select: { slug: true, updatedAt: true } });
  },

  async listRelated(
    postId: string,
    categoryIds: string[],
    tagIds: string[] = [],
    take = 3
  ): Promise<PublicPostSummary[]> {
    // Relevance = shares a category OR a tag with the current article.
    const relatedOr: Prisma.BlogPostWhereInput[] = [];
    if (categoryIds.length) relatedOr.push({ categories: { some: { categoryId: { in: categoryIds } } } });
    if (tagIds.length) relatedOr.push({ tags: { some: { tagId: { in: tagIds } } } });

    const rows = await db.blogPost.findMany({
      where: {
        ...publicWhere(),
        id: { not: postId },
        ...(relatedOr.length ? { OR: relatedOr } : {}),
      },
      orderBy: { publishedAt: "desc" },
      take,
      include: {
        author: { select: { id: true, name: true, slug: true, position: true, photoMediaId: true } },
        categories: { include: { category: { select: { name: true, slug: true } } } },
      },
    });
    const urls = await getMediaUrlMap([
      ...rows.map((r) => r.featuredImageId),
      ...rows.map((r) => r.author?.photoMediaId),
    ]);
    return rows.map((r) => ({
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      featuredImageUrl: r.featuredImageId ? urls.get(r.featuredImageId) ?? null : null,
      readingTime: r.readingTime,
      publishedAt: r.publishedAt,
      isFeatured: r.isFeatured,
      author: authorRef(r.author, r.author?.photoMediaId ? urls.get(r.author.photoMediaId) ?? null : null),
      categories: r.categories.map((c) => ({ name: c.category.name, slug: c.category.slug })),
    }));
  },

  categoryIdsFor(postId: string): Promise<{ categoryId: string }[]> {
    return db.postCategory.findMany({ where: { postId }, select: { categoryId: true } });
  },

  tagIdsFor(postId: string): Promise<{ tagId: string }[]> {
    return db.postTag.findMany({ where: { postId }, select: { tagId: true } });
  },

  /** Slug + category/tag slugs needed to revalidate this post's public pages. */
  async revalidationInfo(id: string): Promise<{ slug: string; categorySlugs: string[]; tagSlugs: string[] } | null> {
    const post = await db.blogPost.findUnique({
      where: { id },
      select: {
        slug: true,
        categories: { select: { category: { select: { slug: true } } } },
        tags: { select: { tag: { select: { slug: true } } } },
      },
    });
    if (!post) return null;
    return {
      slug: post.slug,
      categorySlugs: post.categories.map((c) => c.category.slug),
      tagSlugs: post.tags.map((t) => t.tag.slug),
    };
  },

  /**
   * Public full-site search across title, excerpt, category name, tag name and
   * author name. (Block body text lives in a JSON column and is intentionally
   * not queried here — see notes in post-service.search.)
   */
  async search(
    query: string,
    filter: { page?: number; pageSize?: number } = {}
  ): Promise<Paginated<PublicPostSummary>> {
    const q = query.trim();
    const where: Prisma.BlogPostWhereInput = {
      ...publicWhere(),
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
        { categories: { some: { category: { name: { contains: q, mode: "insensitive" } } } } },
        { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
        { author: { name: { contains: q, mode: "insensitive" } } },
      ],
    };

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 9, maxPageSize: 48 }
    );

    const [rows, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip,
        take,
        include: {
          author: { select: { id: true, name: true, slug: true, position: true, photoMediaId: true } },
          categories: { include: { category: { select: { name: true, slug: true } } } },
        },
      }),
      db.blogPost.count({ where }),
    ]);

    const urls = await getMediaUrlMap([
      ...rows.map((r) => r.featuredImageId),
      ...rows.map((r) => r.author?.photoMediaId),
    ]);
    const items: PublicPostSummary[] = rows.map((r) => ({
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      featuredImageUrl: r.featuredImageId ? urls.get(r.featuredImageId) ?? null : null,
      readingTime: r.readingTime,
      publishedAt: r.publishedAt,
      isFeatured: r.isFeatured,
      author: authorRef(r.author, r.author?.photoMediaId ? urls.get(r.author.photoMediaId) ?? null : null),
      categories: r.categories.map((c) => ({ name: c.category.name, slug: c.category.slug })),
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  async findPublishedIdBySlug(slug: string): Promise<string | null> {
    const post = await db.blogPost.findFirst({ where: { slug, ...publicWhere() }, select: { id: true } });
    return post?.id ?? null;
  },

  recordView(postId: string, ipHash: string | null) {
    return db.blogView.create({ data: { postId, ipHash } });
  },

  /* ------------------------------ Metrics ---------------------------- */

  async stats() {
    const [total, published, drafts, scheduled, archived, featured] = await Promise.all([
      db.blogPost.count(),
      db.blogPost.count({ where: { status: "PUBLISHED" } }),
      db.blogPost.count({ where: { status: "DRAFT" } }),
      db.blogPost.count({ where: { status: "SCHEDULED" } }),
      db.blogPost.count({ where: { status: "ARCHIVED" } }),
      db.blogPost.count({ where: { isFeatured: true } }),
    ]);
    return { total, published, drafts, scheduled, archived, featured };
  },

  /** Rich metrics for the admin Knowledge Center dashboard. */
  async dashboard() {
    const [
      base,
      categoryRows,
      authorRows,
      mostViewedRows,
      recentRows,
      publishedDates,
    ] = await Promise.all([
      this.stats(),
      db.category.findMany({
        select: { name: true, slug: true, _count: { select: { posts: true } } },
        orderBy: { posts: { _count: "desc" } },
      }),
      db.author.findMany({
        select: { name: true, slug: true, _count: { select: { posts: true } } },
        orderBy: { posts: { _count: "desc" } },
        take: 5,
      }),
      db.blogPost.findMany({
        where: publicWhere(),
        select: { title: true, slug: true, _count: { select: { views: true } } },
        orderBy: { views: { _count: "desc" } },
        take: 5,
      }),
      db.blogPost.findMany({
        select: { title: true, slug: true, status: true, createdAt: true, publishedAt: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      db.blogPost.findMany({
        where: { ...publicWhere(), publishedAt: { not: null } },
        select: { publishedAt: true },
      }),
    ]);

    // Bucket published posts into the last 12 calendar months.
    const months: { key: string; label: string; count: number }[] = [];
    const now = new Date();
    const monthIndex = new Map<string, number>();
    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthIndex.set(key, months.length);
      months.push({
        key,
        label: d.toLocaleDateString("en-US", { month: "short" }),
        count: 0,
      });
    }
    for (const row of publishedDates) {
      if (!row.publishedAt) continue;
      const d = new Date(row.publishedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const idx = monthIndex.get(key);
      if (idx !== undefined) months[idx].count += 1;
    }

    return {
      ...base,
      categoryDistribution: categoryRows.map((c) => ({
        name: c.name,
        slug: c.slug,
        count: c._count.posts,
      })),
      topAuthors: authorRows.map((a) => ({
        name: a.name,
        slug: a.slug,
        count: a._count.posts,
      })),
      mostViewed: mostViewedRows.map((p) => ({
        title: p.title,
        slug: p.slug,
        views: p._count.views,
      })),
      recentPosts: recentRows.map((p) => ({
        title: p.title,
        slug: p.slug,
        status: p.status,
        createdAt: p.createdAt,
        publishedAt: p.publishedAt,
      })),
      postsPerMonth: months.map((m) => ({ label: m.label, count: m.count })),
    };
  },
};
