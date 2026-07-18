import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import type {
  PageModel,
  PageListItem,
  PublicPage,
  SectionModel,
  SeoModel,
} from "@/features/cms/types";
import type { PageFilterInput } from "@/features/cms/validation/schemas";

const PAGE_SIZE_DEFAULT = 20;
const PAGE_SIZE_MAX = 100;

type SectionRow = {
  id: string;
  pageId: string;
  type: string;
  displayOrder: number;
  isPublished: boolean;
  content: Prisma.JsonValue;
};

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

function toSection(row: SectionRow): SectionModel {
  return {
    id: row.id,
    pageId: row.pageId,
    type: row.type,
    displayOrder: row.displayOrder,
    isPublished: row.isPublished,
    content: (row.content ?? {}) as Record<string, unknown>,
  };
}

function toSeo(row: SeoRow): SeoModel | null {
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

export const pageRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.CmsPageCreateInput) {
    return client.cmsPage.create({ data });
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.CmsPageUpdateInput) {
    return client.cmsPage.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.cmsPage.delete({ where: { id } });
  },

  findRawById(id: string) {
    return db.cmsPage.findUnique({ where: { id } });
  },

  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.cmsPage.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  async findById(id: string): Promise<PageModel | null> {
    const page = await db.cmsPage.findUnique({
      where: { id },
      include: { sections: { orderBy: { displayOrder: "asc" } }, seo: true },
    });
    if (!page) return null;
    return {
      id: page.id,
      slug: page.slug,
      title: page.title,
      status: page.status,
      isSystem: page.isSystem,
      sections: page.sections.map(toSection),
      seo: toSeo(page.seo),
      createdAt: page.createdAt,
      updatedAt: page.updatedAt,
    };
  },

  async list(filter: PageFilterInput): Promise<Paginated<PageListItem>> {
    const where: Prisma.CmsPageWhereInput = {};
    if (filter.status) where.status = filter.status;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { slug: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: PAGE_SIZE_DEFAULT, maxPageSize: PAGE_SIZE_MAX }
    );

    const [rows, total] = await Promise.all([
      db.cmsPage.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take,
        include: { _count: { select: { sections: true } } },
      }),
      db.cmsPage.count({ where }),
    ]);

    const items: PageListItem[] = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      status: r.status,
      isSystem: r.isSystem,
      sectionCount: r._count.sections,
      updatedAt: r.updatedAt,
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  /** Published page with only its published sections — for public rendering. */
  async getPublishedBySlug(slug: string): Promise<PublicPage | null> {
    const page = await db.cmsPage.findFirst({
      where: { slug, status: "PUBLISHED" },
      include: {
        sections: { where: { isPublished: true }, orderBy: { displayOrder: "asc" } },
        seo: true,
      },
    });
    if (!page) return null;
    return {
      slug: page.slug,
      title: page.title,
      sections: page.sections.map(toSection),
      seo: toSeo(page.seo),
    };
  },

  /** SEO row only (published pages) — for generateMetadata. */
  async getSeoBySlug(slug: string): Promise<{ title: string; seo: SeoModel | null } | null> {
    const page = await db.cmsPage.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: {
        title: true,
        seo: {
          select: {
            title: true,
            description: true,
            keywords: true,
            canonical: true,
            ogTitle: true,
            ogDescription: true,
            ogImageUrl: true,
            twitterCard: true,
            robots: true,
          },
        },
      },
    });
    if (!page) return null;
    return { title: page.title, seo: toSeo(page.seo) };
  },

  listPublishedSlugs(): Promise<{ slug: string }[]> {
    return db.cmsPage.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } });
  },

  /* ------------------------------ Sections ------------------------------ */

  findSectionById(id: string) {
    return db.cmsSection.findUnique({ where: { id } });
  },

  createSection(client: Prisma.TransactionClient, data: Prisma.CmsSectionCreateInput) {
    return client.cmsSection.create({ data });
  },

  updateSection(client: Prisma.TransactionClient, id: string, data: Prisma.CmsSectionUpdateInput) {
    return client.cmsSection.update({ where: { id }, data });
  },

  deleteSection(client: Prisma.TransactionClient, id: string) {
    return client.cmsSection.delete({ where: { id } });
  },

  async maxSectionOrder(pageId: string): Promise<number> {
    const row = await db.cmsSection.aggregate({
      where: { pageId },
      _max: { displayOrder: true },
    });
    return row._max.displayOrder ?? -1;
  },

  listSectionsForPage(pageId: string) {
    return db.cmsSection.findMany({ where: { pageId }, orderBy: { displayOrder: "asc" } });
  },

  /* -------------------------------- SEO -------------------------------- */

  upsertSeo(
    client: Prisma.TransactionClient,
    pageId: string,
    data: Omit<Prisma.CmsSeoCreateInput, "page">
  ) {
    return client.cmsSeo.upsert({
      where: { pageId },
      update: data,
      create: { ...data, page: { connect: { id: pageId } } },
    });
  },
};
