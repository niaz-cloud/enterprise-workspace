import type { Prisma } from "@/generated/prisma/client";

export const CMS_ENTITY = {
  PAGE: "CmsPage",
  SECTION: "CmsSection",
  SETTINGS: "CompanySetting",
  SEO: "CmsSeo",
} as const;

export const CMS_ACTION = {
  PAGE_CREATED: "page.created",
  PAGE_UPDATED: "page.updated",
  PAGE_PUBLISHED: "page.published",
  PAGE_UNPUBLISHED: "page.unpublished",
  PAGE_ARCHIVED: "page.archived",
  PAGE_RESTORED: "page.restored",
  PAGE_DUPLICATED: "page.duplicated",
  PAGE_DELETED: "page.deleted",
  SEO_UPDATED: "seo.updated",
  SECTION_ADDED: "section.added",
  SECTION_UPDATED: "section.updated",
  SECTION_DUPLICATED: "section.duplicated",
  SECTION_REORDERED: "section.reordered",
  SECTION_PUBLISHED: "section.published",
  SECTION_UNPUBLISHED: "section.unpublished",
  SECTION_DELETED: "section.deleted",
  SETTINGS_UPDATED: "settings.updated",
} as const;

export async function logActivity(
  client: Prisma.TransactionClient,
  input: {
    entity: string;
    entityId: string;
    action: string;
    userId?: string | null;
    metadata?: Prisma.InputJsonValue;
  }
) {
  await client.activityLog.create({
    data: {
      entity: input.entity,
      entityId: input.entityId,
      action: input.action,
      userId: input.userId ?? null,
      metadata: input.metadata,
    },
  });
}
