import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma } from "@/generated/prisma/client";
import { pageRepository } from "@/features/cms/repository/page-repository";
import { slugify } from "@/features/cms/lib/slug";
import { logActivity, CMS_ENTITY, CMS_ACTION } from "@/features/cms/lib/activity";
import { getSectionDefinition } from "@/features/cms/lib/sections";
import { validateSectionContent } from "@/features/cms/validation/schemas";
import { notificationTriggers } from "@/features/notifications/triggers";
import type {
  SeoInput,
  PageFilterInput,
} from "@/features/cms/validation/schemas";

async function ensureUniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "page";
  let slug = root;
  let n = 1;
  while (await pageRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

export const pageService = {
  listPages(filter: PageFilterInput) {
    return pageRepository.list(filter);
  },

  getPage(id: string) {
    return pageRepository.findById(id);
  },

  getPublishedBySlug(slug: string) {
    return pageRepository.getPublishedBySlug(slug);
  },

  getSeoBySlug(slug: string) {
    return pageRepository.getSeoBySlug(slug);
  },

  listPublishedSlugs() {
    return pageRepository.listPublishedSlugs();
  },

  async createPage(input: { title: string; slug?: string }, userId: string) {
    const slug = await ensureUniqueSlug(input.slug ?? slugify(input.title));
    return db.$transaction(async (tx) => {
      const created = await pageRepository.create(tx, {
        title: input.title,
        slug,
        status: "DRAFT",
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      });
      await logActivity(tx, {
        entity: CMS_ENTITY.PAGE,
        entityId: created.id,
        action: CMS_ACTION.PAGE_CREATED,
        userId,
        metadata: { title: created.title, slug: created.slug },
      });
      return created;
    });
  },

  async updatePage(id: string, input: { title: string; slug: string }, userId: string) {
    const existing = await pageRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Page not found");

    let slug = existing.slug;
    if (!existing.isSystem && input.slug && input.slug !== existing.slug) {
      slug = await ensureUniqueSlug(input.slug, id);
    }

    return db.$transaction(async (tx) => {
      const updated = await pageRepository.update(tx, id, { title: input.title, slug });
      await logActivity(tx, {
        entity: CMS_ENTITY.PAGE,
        entityId: id,
        action: CMS_ACTION.PAGE_UPDATED,
        userId,
      });
      return updated;
    });
  },

  async setStatus(
    id: string,
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED",
    userId: string
  ) {
    const existing = await pageRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Page not found");
    if (existing.isSystem) throw ApiError.badRequest("System page publication state is locked.");
    if (existing.status === status) return;

    const action =
      status === "PUBLISHED"
        ? CMS_ACTION.PAGE_PUBLISHED
        : status === "ARCHIVED"
          ? CMS_ACTION.PAGE_ARCHIVED
          : existing.status === "ARCHIVED"
            ? CMS_ACTION.PAGE_RESTORED
            : CMS_ACTION.PAGE_UNPUBLISHED;

    await db.$transaction(async (tx) => {
      await pageRepository.update(tx, id, { status });
      await logActivity(tx, { entity: CMS_ENTITY.PAGE, entityId: id, action, userId });
    });

    if (status === "PUBLISHED") {
      void notificationTriggers.cmsPagePublished({ pageId: id, title: existing.title, actorId: userId });
    }
  },

  async duplicatePage(id: string, userId: string) {
    const source = await pageRepository.findById(id);
    if (!source) throw ApiError.notFound("Page not found");
    if (source.isSystem) throw ApiError.badRequest("System pages cannot be duplicated.");
    const slug = await ensureUniqueSlug(slugify(`${source.slug}-copy`));

    return db.$transaction(async (tx) => {
      const created = await pageRepository.create(tx, {
        title: `${source.title} (Copy)`,
        slug,
        status: "DRAFT",
        isSystem: false,
        sections: {
          create: source.sections.map((s) => ({
            type: s.type,
            displayOrder: s.displayOrder,
            isPublished: s.isPublished,
            content: s.content as Prisma.InputJsonValue,
          })),
        },
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      });
      if (source.seo) {
        await pageRepository.upsertSeo(tx, created.id, {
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
        entity: CMS_ENTITY.PAGE,
        entityId: created.id,
        action: CMS_ACTION.PAGE_DUPLICATED,
        userId,
        metadata: { sourceId: id },
      });
      return created;
    });
  },

  async deletePage(id: string, userId: string) {
    const existing = await pageRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Page not found");
    if (existing.isSystem) throw ApiError.badRequest("System pages cannot be deleted.");

    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: CMS_ENTITY.PAGE,
        entityId: id,
        action: CMS_ACTION.PAGE_DELETED,
        userId,
        metadata: { title: existing.title },
      });
      await pageRepository.delete(tx, id);
    });
  },

  /* ------------------------------ SEO ------------------------------ */

  async updateSeo(pageId: string, input: SeoInput, userId: string) {
    const page = await pageRepository.findRawById(pageId);
    if (!page) throw ApiError.notFound("Page not found");
    if (page.isSystem) throw ApiError.badRequest("System page structure is locked.");

    const clean = (v?: string) => (v && v.trim() ? v.trim() : null);
    await db.$transaction(async (tx) => {
      await pageRepository.upsertSeo(tx, pageId, {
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
        entity: CMS_ENTITY.SEO,
        entityId: pageId,
        action: CMS_ACTION.SEO_UPDATED,
        userId,
      });
    });
  },

  /* ---------------------------- Sections ---------------------------- */

  async addSection(pageId: string, type: string, userId: string) {
    const page = await pageRepository.findRawById(pageId);
    if (!page) throw ApiError.notFound("Page not found");
    const def = getSectionDefinition(type);
    if (!def) throw ApiError.badRequest("Unknown section type.");

    const nextOrder = (await pageRepository.maxSectionOrder(pageId)) + 1;
    const content = validateSectionContent(type, def.defaultContent);

    return db.$transaction(async (tx) => {
      const created = await pageRepository.createSection(tx, {
        page: { connect: { id: pageId } },
        type,
        displayOrder: nextOrder,
        isPublished: true,
        content: content as Prisma.InputJsonValue,
      });
      await logActivity(tx, {
        entity: CMS_ENTITY.SECTION,
        entityId: created.id,
        action: CMS_ACTION.SECTION_ADDED,
        userId,
        metadata: { pageId, type },
      });
      return created;
    });
  },

  async updateSection(sectionId: string, content: unknown, userId: string) {
    const section = await pageRepository.findSectionById(sectionId);
    if (!section) throw ApiError.notFound("Section not found");
    const clean = validateSectionContent(section.type, content);

    return db.$transaction(async (tx) => {
      const updated = await pageRepository.updateSection(tx, sectionId, {
        content: clean as Prisma.InputJsonValue,
      });
      await logActivity(tx, {
        entity: CMS_ENTITY.SECTION,
        entityId: sectionId,
        action: CMS_ACTION.SECTION_UPDATED,
        userId,
      });
      return updated;
    });
  },

  async setSectionPublished(sectionId: string, published: boolean, userId: string) {
    const section = await pageRepository.findSectionById(sectionId);
    if (!section) throw ApiError.notFound("Section not found");
    const page = await pageRepository.findRawById(section.pageId);
    if (page?.isSystem) throw ApiError.badRequest("System page structure is locked.");
    if (section.isPublished === published) return;

    await db.$transaction(async (tx) => {
      await pageRepository.updateSection(tx, sectionId, { isPublished: published });
      await logActivity(tx, {
        entity: CMS_ENTITY.SECTION,
        entityId: sectionId,
        action: published ? CMS_ACTION.SECTION_PUBLISHED : CMS_ACTION.SECTION_UNPUBLISHED,
        userId,
      });
    });
  },

  async duplicateSection(sectionId: string, userId: string) {
    const section = await pageRepository.findSectionById(sectionId);
    if (!section) throw ApiError.notFound("Section not found");
    const page = await pageRepository.findRawById(section.pageId);
    if (page?.isSystem) throw ApiError.badRequest("System page structure is locked.");
    const nextOrder = (await pageRepository.maxSectionOrder(section.pageId)) + 1;

    return db.$transaction(async (tx) => {
      const created = await pageRepository.createSection(tx, {
        page: { connect: { id: section.pageId } },
        type: section.type,
        displayOrder: nextOrder,
        isPublished: section.isPublished,
        content: (section.content ?? {}) as Prisma.InputJsonValue,
      });
      await logActivity(tx, {
        entity: CMS_ENTITY.SECTION,
        entityId: created.id,
        action: CMS_ACTION.SECTION_DUPLICATED,
        userId,
        metadata: { sourceId: sectionId },
      });
      return created;
    });
  },

  async deleteSection(sectionId: string, userId: string) {
    const section = await pageRepository.findSectionById(sectionId);
    if (!section) throw ApiError.notFound("Section not found");
    const page = await pageRepository.findRawById(section.pageId);
    if (page?.isSystem) throw ApiError.badRequest("System page structure is locked.");

    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: CMS_ENTITY.SECTION,
        entityId: sectionId,
        action: CMS_ACTION.SECTION_DELETED,
        userId,
        metadata: { pageId: section.pageId, type: section.type },
      });
      await pageRepository.deleteSection(tx, sectionId);
    });
  },

  /** Persist a new section ordering for a page. `orderedIds` is the full set. */
  async reorderSections(pageId: string, orderedIds: string[], userId: string) {
    const page = await pageRepository.findRawById(pageId);
    if (!page) throw ApiError.notFound("Page not found");
    if (page.isSystem) throw ApiError.badRequest("System page structure is locked.");
    const current = await pageRepository.listSectionsForPage(pageId);
    const currentIds = new Set(current.map((s) => s.id));
    if (
      orderedIds.length !== current.length ||
      !orderedIds.every((id) => currentIds.has(id))
    ) {
      throw ApiError.badRequest("Section ordering does not match the page.");
    }

    await db.$transaction(async (tx) => {
      // Two-pass to avoid transient unique collisions is unnecessary (no unique
      // on displayOrder), but we still write each new position.
      for (let i = 0; i < orderedIds.length; i += 1) {
        await pageRepository.updateSection(tx, orderedIds[i], { displayOrder: i });
      }
      await logActivity(tx, {
        entity: CMS_ENTITY.PAGE,
        entityId: pageId,
        action: CMS_ACTION.SECTION_REORDERED,
        userId,
      });
    });
  },
};
