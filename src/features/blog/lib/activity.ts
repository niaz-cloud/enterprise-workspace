import type { Prisma } from "@/generated/prisma/client";

export const BLOG_ENTITY = {
  POST: "BlogPost",
  CATEGORY: "Category",
  TAG: "Tag",
  AUTHOR: "Author",
} as const;

export const BLOG_ACTION = {
  POST_CREATED: "post.created",
  POST_UPDATED: "post.updated",
  POST_PUBLISHED: "post.published",
  POST_SCHEDULED: "post.scheduled",
  POST_UNPUBLISHED: "post.unpublished",
  POST_ARCHIVED: "post.archived",
  POST_RESTORED: "post.restored",
  POST_DUPLICATED: "post.duplicated",
  POST_DELETED: "post.deleted",
  SEO_UPDATED: "post.seo_updated",
  CATEGORY_CREATED: "category.created",
  CATEGORY_UPDATED: "category.updated",
  CATEGORY_DELETED: "category.deleted",
  TAG_CREATED: "tag.created",
  TAG_DELETED: "tag.deleted",
  AUTHOR_CREATED: "author.created",
  AUTHOR_UPDATED: "author.updated",
  AUTHOR_DELETED: "author.deleted",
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
