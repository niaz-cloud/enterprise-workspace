"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireMedia } from "@/features/media/lib/guard";
import { mediaService } from "@/features/media/services/media-service";
import { folderService } from "@/features/media/services/folder-service";
import { tagService } from "@/features/media/services/tag-service";
import { usageService } from "@/features/media/services/usage-service";
import {
  updateMediaSchema,
  moveMediaSchema,
  setMediaTagsSchema,
  createFolderSchema,
  renameFolderSchema,
  createTagSchema,
  setUsageSchema,
} from "@/features/media/validation/schemas";

export type MediaActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

function revalidateMedia() {
  revalidatePath("/admin/media");
}

function toError(error: unknown, fallback: string): MediaActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

/* ------------------------------- Media -------------------------------- */

export async function updateMediaAction(id: string, input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = updateMediaSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await mediaService.updateMedia(id, parsed.data, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update media.");
  }
}

export async function moveMediaAction(id: string, input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = moveMediaSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid folder." };
  try {
    await mediaService.moveMedia(id, parsed.data.folderId, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to move media.");
  }
}

export async function setMediaTagsAction(id: string, input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = setMediaTagsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid tags." };
  try {
    await mediaService.setTags(id, parsed.data.tags, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update tags.");
  }
}

export async function deleteMediaAction(id: string): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_DELETE);
  if (!guard.ok) return guard;
  try {
    await mediaService.softDelete(id, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to delete media.");
  }
}

export async function restoreMediaAction(id: string): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_DELETE);
  if (!guard.ok) return guard;
  try {
    await mediaService.restore(id, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to restore media.");
  }
}

export async function purgeMediaAction(id: string): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_DELETE);
  if (!guard.ok) return guard;
  try {
    await mediaService.purge(id, guard.user.id);
    revalidateMedia();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to permanently delete media.");
  }
}

/* ------------------------------ Folders ------------------------------- */

export async function createFolderAction(input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = createFolderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "A folder name is required." };
  try {
    const folder = await folderService.create(parsed.data.name, parsed.data.parentId ?? null, guard.user.id);
    revalidateMedia();
    return { ok: true, id: folder.id };
  } catch (error) {
    return toError(error, "Failed to create folder.");
  }
}

export async function renameFolderAction(id: string, input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = renameFolderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "A folder name is required." };
  try {
    await folderService.rename(id, parsed.data.name, guard.user.id);
    revalidateMedia();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to rename folder.");
  }
}

export async function deleteFolderAction(id: string): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  try {
    await folderService.delete(id, guard.user.id);
    revalidateMedia();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete folder.");
  }
}

/* -------------------------------- Tags -------------------------------- */

export async function createTagAction(input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  const parsed = createTagSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "A tag name is required." };
  try {
    const tag = await tagService.create(parsed.data.name, guard.user.id);
    revalidateMedia();
    return { ok: true, id: tag.id };
  } catch (error) {
    return toError(error, "Failed to create tag.");
  }
}

export async function deleteTagAction(id: string): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_EDIT);
  if (!guard.ok) return guard;
  try {
    await tagService.delete(id, guard.user.id);
    revalidateMedia();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete tag.");
  }
}

/* -------------------------------- Usage ------------------------------- */

/**
 * Records/clears which media a CMS field references. Callable by any content
 * editor (CMS integration point), so it requires only MEDIA_VIEW.
 */
export async function setMediaUsageAction(input: unknown): Promise<MediaActionResult> {
  const guard = await requireMedia(PERMISSIONS.MEDIA_VIEW);
  if (!guard.ok) return guard;
  const parsed = setUsageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid usage payload." };
  try {
    await usageService.setUsage(parsed.data);
    revalidateMedia();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to record media usage.");
  }
}
