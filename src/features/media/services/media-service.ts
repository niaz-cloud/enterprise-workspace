import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma } from "@/generated/prisma/client";
import { mediaRepository } from "@/features/media/repository/media-repository";
import { tagRepository } from "@/features/media/repository/tag-repository";
import { usageRepository } from "@/features/media/repository/usage-repository";
import { storeMedia, removeMedia } from "@/features/media/lib/storage";
import { kindForMime, extensionForMime, isAllowedMime, MAX_UPLOAD_BYTES } from "@/features/media/lib/mime";
import { slugify } from "@/features/media/lib/slug";
import { logActivity, MEDIA_ENTITY, MEDIA_ACTION } from "@/features/media/lib/activity";
import { notificationTriggers } from "@/features/notifications/triggers";
import type { MediaFilterInput, UpdateMediaInput } from "@/features/media/validation/schemas";

export type UploadInput = {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  folderId?: string | null;
  alt?: string | null;
  tags?: string[];
};

function assertUploadable(mimeType: string, size: number) {
  if (!isAllowedMime(mimeType)) throw ApiError.badRequest(`Unsupported file type: ${mimeType}`);
  if (size > MAX_UPLOAD_BYTES) throw ApiError.badRequest("File exceeds the 25MB upload limit.");
}

async function resolveTagIds(client: Prisma.TransactionClient, names: string[]): Promise<string[]> {
  const cleaned = names
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name) => ({ name, slug: slugify(name) }))
    .filter((t) => t.slug.length > 0);
  if (!cleaned.length) return [];
  return tagRepository.upsertMany(client, cleaned);
}

export const mediaService = {
  listMedia(filter: MediaFilterInput) {
    return mediaRepository.list(filter);
  },

  getMedia(id: string) {
    return mediaRepository.findById(id);
  },

  getUsage(mediaId: string) {
    return mediaRepository.listUsage(mediaId);
  },

  listUploaders() {
    return mediaRepository.listUploaders();
  },

  listForPicker(search?: string, imagesOnly = false) {
    return mediaRepository.listForPicker(search, imagesOnly);
  },

  async stats() {
    const [total, trashed] = await Promise.all([
      mediaRepository.counts(),
      mediaRepository.trashedCount(),
    ]);
    return { total, trashed };
  },

  async uploadMedia(input: UploadInput, userId: string) {
    assertUploadable(input.mimeType, input.buffer.length);
    const kind = kindForMime(input.mimeType);
    const stored = await storeMedia(
      { buffer: input.buffer, mimeType: input.mimeType, originalName: input.originalName },
      kind
    );
    const extension = extensionForMime(input.mimeType, input.originalName);

    const created = await db.$transaction(async (tx) => {
      const media = await mediaRepository.create(tx, {
        filename: input.originalName,
        originalName: input.originalName,
        mimeType: input.mimeType,
        extension,
        kind,
        width: stored.width,
        height: stored.height,
        size: stored.size,
        alt: input.alt ?? null,
        provider: stored.provider,
        cloudinaryId: stored.cloudinaryId,
        secureUrl: stored.secureUrl,
        thumbnailUrl: stored.thumbnailUrl,
        ...(input.folderId ? { folder: { connect: { id: input.folderId } } } : {}),
        ...(userId ? { uploadedBy: { connect: { id: userId } } } : {}),
      });

      if (input.tags?.length) {
        const tagIds = await resolveTagIds(tx, input.tags);
        await mediaRepository.setTags(tx, media.id, tagIds);
      }

      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: media.id,
        action: MEDIA_ACTION.UPLOADED,
        userId,
        metadata: { originalName: media.originalName, kind, size: media.size },
      });
      return media;
    });

    void notificationTriggers.mediaUploaded({
      mediaId: created.id,
      name: created.originalName,
      actorId: userId,
    });
    return mediaRepository.findById(created.id);
  },

  async updateMedia(id: string, input: UpdateMediaInput, userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");

    const data: Prisma.MediaUpdateInput = {};
    if (input.filename !== undefined) data.filename = input.filename;
    if (input.alt !== undefined) data.alt = input.alt || null;
    if (input.caption !== undefined) data.caption = input.caption || null;

    await db.$transaction(async (tx) => {
      await mediaRepository.update(tx, id, data);
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.UPDATED,
        userId,
      });
    });
    return mediaRepository.findById(id);
  },

  async moveMedia(id: string, folderId: string | null, userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");

    await db.$transaction(async (tx) => {
      await mediaRepository.update(tx, id, {
        folder: folderId ? { connect: { id: folderId } } : { disconnect: true },
      });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.MOVED,
        userId,
        metadata: { folderId },
      });
    });
    return mediaRepository.findById(id);
  },

  async setTags(id: string, tags: string[], userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");

    await db.$transaction(async (tx) => {
      const tagIds = await resolveTagIds(tx, tags);
      await mediaRepository.setTags(tx, id, tagIds);
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.UPDATED,
        userId,
        metadata: { tags },
      });
    });
    return mediaRepository.findById(id);
  },

  async replaceMedia(
    id: string,
    file: { buffer: Buffer; mimeType: string; originalName: string },
    userId: string
  ) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");
    assertUploadable(file.mimeType, file.buffer.length);

    const kind = kindForMime(file.mimeType);
    const stored = await storeMedia(file, kind);
    const extension = extensionForMime(file.mimeType, file.originalName);

    await db.$transaction(async (tx) => {
      await mediaRepository.update(tx, id, {
        originalName: file.originalName,
        mimeType: file.mimeType,
        extension,
        kind,
        width: stored.width,
        height: stored.height,
        size: stored.size,
        provider: stored.provider,
        cloudinaryId: stored.cloudinaryId,
        secureUrl: stored.secureUrl,
        thumbnailUrl: stored.thumbnailUrl,
      });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.REPLACED,
        userId,
      });
    });

    // Old storage object is orphaned once the row points at the new one.
    await removeMedia(existing.provider, existing.cloudinaryId, existing.kind);
    return mediaRepository.findById(id);
  },

  async softDelete(id: string, userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");
    if (existing.deletedAt) return;

    // Prevent deleting assets that are currently referenced somewhere.
    const usageCount = await usageRepository.countForMedia(id);
    if (usageCount > 0) {
      throw ApiError.conflict(
        `This asset is in use in ${usageCount} place${usageCount === 1 ? "" : "s"}. Remove those references before deleting it.`
      );
    }

    await db.$transaction(async (tx) => {
      await mediaRepository.update(tx, id, { deletedAt: new Date() });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.DELETED,
        userId,
      });
    });

    void notificationTriggers.mediaDeleted({
      mediaId: id,
      name: existing.originalName,
      actorId: userId,
    });
  },

  async restore(id: string, userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");
    if (!existing.deletedAt) return;

    await db.$transaction(async (tx) => {
      await mediaRepository.update(tx, id, { deletedAt: null });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.RESTORED,
        userId,
      });
    });
  },

  async purge(id: string, userId: string) {
    const existing = await mediaRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Media not found");

    // Guard permanent deletion too — a trashed asset may still be referenced.
    const usageCount = await usageRepository.countForMedia(id);
    if (usageCount > 0) {
      throw ApiError.conflict(
        `This asset is in use in ${usageCount} place${usageCount === 1 ? "" : "s"}. Remove those references before permanently deleting it.`
      );
    }

    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: MEDIA_ENTITY.MEDIA,
        entityId: id,
        action: MEDIA_ACTION.PURGED,
        userId,
        metadata: { originalName: existing.originalName },
      });
      await mediaRepository.hardDelete(tx, id);
    });
    await removeMedia(existing.provider, existing.cloudinaryId, existing.kind);
  },
};
