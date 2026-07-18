import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { mediaRepository } from "@/features/media/repository/media-repository";
import { usageRepository } from "@/features/media/repository/usage-repository";
import type { SetUsageInput } from "@/features/media/validation/schemas";

/**
 * Records (or clears) which asset a given entity field references. Other modules
 * (e.g. the CMS SEO form and section editor) call this when they pick or remove
 * an image, keeping the "usage" panel and "unused files" filter accurate without
 * coupling those modules to the media schema.
 */
export const usageService = {
  async setUsage(input: SetUsageInput) {
    const field = input.field ?? null;

    await db.$transaction(async (tx) => {
      if (input.mediaId === null) {
        await usageRepository.clearForField(tx, {
          entityType: input.entityType,
          entityId: input.entityId,
          field,
        });
        return;
      }

      const media = await mediaRepository.findRawById(input.mediaId);
      if (!media) throw ApiError.notFound("Media not found");

      await usageRepository.setForField(tx, {
        mediaId: input.mediaId,
        entityType: input.entityType,
        entityId: input.entityId,
        field,
      });
    });
  },

  listForMedia(mediaId: string) {
    return usageRepository.listForMedia(mediaId);
  },
};
