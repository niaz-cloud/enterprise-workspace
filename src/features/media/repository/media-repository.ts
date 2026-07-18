import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import type { MediaModel, MediaPickerItem } from "@/features/media/types";
import type { MediaFilterInput } from "@/features/media/validation/schemas";

const PAGE_SIZE_DEFAULT = 24;
const PAGE_SIZE_MAX = 100;

const detailInclude = {
  folder: { select: { id: true, name: true } },
  uploadedBy: { select: { id: true, name: true } },
  tags: { include: { tag: true } },
  _count: { select: { usages: true } },
} satisfies Prisma.MediaInclude;

type MediaRow = Prisma.MediaGetPayload<{ include: typeof detailInclude }>;

function toModel(row: MediaRow): MediaModel {
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.originalName,
    mimeType: row.mimeType,
    extension: row.extension,
    kind: row.kind,
    width: row.width,
    height: row.height,
    size: row.size,
    alt: row.alt,
    caption: row.caption,
    provider: row.provider,
    cloudinaryId: row.cloudinaryId,
    secureUrl: row.secureUrl,
    thumbnailUrl: row.thumbnailUrl,
    folderId: row.folderId,
    uploadedBy: row.uploadedBy ? { id: row.uploadedBy.id, name: row.uploadedBy.name } : null,
    tags: row.tags.map((t) => ({ id: t.tag.id, name: t.tag.name, slug: t.tag.slug })),
    usageCount: row._count.usages,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function buildWhere(filter: MediaFilterInput): Prisma.MediaWhereInput {
  const where: Prisma.MediaWhereInput = {
    deletedAt: filter.trashed ? { not: null } : null,
  };

  switch (filter.filter) {
    case "images":
      where.kind = "IMAGE";
      break;
    case "video":
      where.kind = "VIDEO";
      break;
    case "pdf":
      where.kind = "PDF";
      break;
    case "documents":
      where.kind = { in: ["DOCUMENT", "PDF"] };
      break;
    case "unused":
      where.usages = { none: {} };
      break;
    case "used":
      where.usages = { some: {} };
      break;
    case "recent": {
      const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      where.createdAt = { gte: since };
      break;
    }
    default:
      break;
  }

  if (filter.folderId) where.folderId = filter.folderId;
  if (filter.uploaderId) where.uploadedById = filter.uploaderId;
  if (filter.tag) where.tags = { some: { tag: { slug: filter.tag } } };
  if (filter.search) {
    where.OR = [
      { filename: { contains: filter.search, mode: "insensitive" } },
      { originalName: { contains: filter.search, mode: "insensitive" } },
      { alt: { contains: filter.search, mode: "insensitive" } },
      { caption: { contains: filter.search, mode: "insensitive" } },
    ];
  }
  if (filter.dateFrom || filter.dateTo) {
    const createdAt: Prisma.DateTimeFilter = {};
    if (filter.dateFrom) createdAt.gte = new Date(filter.dateFrom);
    if (filter.dateTo) createdAt.lte = new Date(`${filter.dateTo}T23:59:59`);
    where.createdAt = createdAt;
  }

  return where;
}

export const mediaRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.MediaCreateInput) {
    return client.media.create({ data });
  },

  findRawById(id: string) {
    return db.media.findUnique({ where: { id } });
  },

  async findById(id: string): Promise<MediaModel | null> {
    const row = await db.media.findUnique({ where: { id }, include: detailInclude });
    return row ? toModel(row) : null;
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.MediaUpdateInput) {
    return client.media.update({ where: { id }, data });
  },

  hardDelete(client: Prisma.TransactionClient, id: string) {
    return client.media.delete({ where: { id } });
  },

  async list(filter: MediaFilterInput): Promise<Paginated<MediaModel>> {
    const where = buildWhere(filter);
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: PAGE_SIZE_DEFAULT, maxPageSize: PAGE_SIZE_MAX }
    );

    const [rows, total] = await Promise.all([
      db.media.findMany({ where, orderBy: { createdAt: "desc" }, skip, take, include: detailInclude }),
      db.media.count({ where }),
    ]);

    return { items: rows.map(toModel), meta: buildPaginationMeta(total, page, pageSize) };
  },

  /** Compact list for the CMS media picker (images-first, non-trashed). */
  async listForPicker(search?: string, kindImageOnly = false): Promise<MediaPickerItem[]> {
    const where: Prisma.MediaWhereInput = { deletedAt: null };
    if (kindImageOnly) where.kind = "IMAGE";
    if (search) {
      where.OR = [
        { originalName: { contains: search, mode: "insensitive" } },
        { filename: { contains: search, mode: "insensitive" } },
        { alt: { contains: search, mode: "insensitive" } },
      ];
    }
    const rows = await db.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        kind: true,
        secureUrl: true,
        thumbnailUrl: true,
        originalName: true,
        alt: true,
      },
    });
    return rows;
  },

  listUploaders(): Promise<{ id: string; name: string }[]> {
    return db.user
      .findMany({
        where: { uploadedMedia: { some: {} } },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      });
  },

  /* ------------------------------ Tags link ------------------------------ */

  async setTags(client: Prisma.TransactionClient, mediaId: string, tagIds: string[]) {
    await client.mediaTagOnMedia.deleteMany({ where: { mediaId } });
    if (tagIds.length) {
      await client.mediaTagOnMedia.createMany({
        data: tagIds.map((tagId) => ({ mediaId, tagId })),
        skipDuplicates: true,
      });
    }
  },

  /* ------------------------------- Usage -------------------------------- */

  listUsage(mediaId: string) {
    return db.mediaUsage.findMany({ where: { mediaId }, orderBy: { createdAt: "desc" } });
  },

  counts() {
    return db.media.count({ where: { deletedAt: null } });
  },

  trashedCount() {
    return db.media.count({ where: { deletedAt: { not: null } } });
  },
};
