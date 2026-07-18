"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireCms } from "@/features/cms/lib/guard";
import { pageService } from "@/features/cms/services/page-service";
import {
  createPageSchema,
  updatePageSchema,
  seoSchema,
  addSectionSchema,
} from "@/features/cms/validation/schemas";

export type CmsActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

function revalidatePage(slug?: string) {
  revalidatePath("/admin/cms/pages");
  revalidatePath("/", "layout");
  if (slug) revalidatePath(slug === "home" ? "/" : `/${slug}`);
}

function toError(error: unknown, fallback: string): CmsActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

/* ------------------------------ Pages ------------------------------ */

export async function createPageAction(input: unknown): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;

  const parsed = createPageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const page = await pageService.createPage(parsed.data, guard.user.id);
    revalidatePage(page.slug);
    return { ok: true, id: page.id };
  } catch (error) {
    return toError(error, "Failed to create page.");
  }
}

export async function updatePageAction(id: string, input: unknown): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;

  const parsed = updatePageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await pageService.updatePage(id, parsed.data, guard.user.id);
    revalidatePage(parsed.data.slug);
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update page.");
  }
}

async function setStatus(
  id: string,
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED",
  fallback: string
): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.setStatus(id, status, guard.user.id);
    revalidatePage();
    return { ok: true, id };
  } catch (error) {
    return toError(error, fallback);
  }
}

export async function publishPageAction(id: string) {
  return setStatus(id, "PUBLISHED", "Failed to publish page.");
}
export async function unpublishPageAction(id: string) {
  return setStatus(id, "DRAFT", "Failed to unpublish page.");
}
export async function archivePageAction(id: string) {
  return setStatus(id, "ARCHIVED", "Failed to archive page.");
}
export async function restorePageAction(id: string) {
  return setStatus(id, "DRAFT", "Failed to restore page.");
}

export async function duplicatePageAction(id: string): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    const page = await pageService.duplicatePage(id, guard.user.id);
    revalidatePage();
    return { ok: true, id: page.id };
  } catch (error) {
    return toError(error, "Failed to duplicate page.");
  }
}

export async function deletePageAction(id: string): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.deletePage(id, guard.user.id);
    revalidatePage();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete page.");
  }
}

/* ------------------------------ SEO ------------------------------ */

export async function updateSeoAction(pageId: string, input: unknown): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_SEO);
  if (!guard.ok) return guard;

  const parsed = seoSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await pageService.updateSeo(pageId, parsed.data, guard.user.id);
    revalidatePage();
    return { ok: true, id: pageId };
  } catch (error) {
    return toError(error, "Failed to update SEO.");
  }
}

/* ---------------------------- Sections ---------------------------- */

export async function addSectionAction(pageId: string, input: unknown): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;

  const parsed = addSectionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Unknown section type." };

  try {
    const section = await pageService.addSection(pageId, parsed.data.type, guard.user.id);
    revalidatePage();
    return { ok: true, id: section.id };
  } catch (error) {
    return toError(error, "Failed to add section.");
  }
}

export async function updateSectionAction(
  sectionId: string,
  content: unknown
): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.updateSection(sectionId, content, guard.user.id);
    revalidatePage();
    return { ok: true, id: sectionId };
  } catch (error) {
    return toError(error, "Failed to save section.");
  }
}

export async function setSectionPublishedAction(
  sectionId: string,
  published: boolean
): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.setSectionPublished(sectionId, published, guard.user.id);
    revalidatePage();
    return { ok: true, id: sectionId };
  } catch (error) {
    return toError(error, "Failed to update section.");
  }
}

export async function duplicateSectionAction(sectionId: string): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    const created = await pageService.duplicateSection(sectionId, guard.user.id);
    revalidatePage();
    return { ok: true, id: created.id };
  } catch (error) {
    return toError(error, "Failed to duplicate section.");
  }
}

export async function deleteSectionAction(sectionId: string): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.deleteSection(sectionId, guard.user.id);
    revalidatePage();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete section.");
  }
}

export async function reorderSectionsAction(
  pageId: string,
  orderedIds: string[]
): Promise<CmsActionResult> {
  const guard = await requireCms(PERMISSIONS.MANAGE_PAGES);
  if (!guard.ok) return guard;
  try {
    await pageService.reorderSections(pageId, orderedIds, guard.user.id);
    revalidatePage();
    return { ok: true, id: pageId };
  } catch (error) {
    return toError(error, "Failed to reorder sections.");
  }
}
