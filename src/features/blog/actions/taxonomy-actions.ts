"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireBlog } from "@/features/blog/lib/guard";
import { categoryService } from "@/features/blog/services/category-service";
import { tagService } from "@/features/blog/services/tag-service";
import { categorySchema, tagSchema } from "@/features/blog/validation/schemas";
import type { BlogActionResult } from "@/features/blog/actions/post-actions";

function revalidate() {
  revalidatePath("/admin/blog/taxonomy");
  revalidatePath("/blog");
}

function toError(error: unknown, fallback: string): BlogActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

/* ---------------------------- Categories --------------------------- */

export async function createCategoryAction(input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_CATEGORIES, "You don't have permission to manage categories.");
  if (!guard.ok) return guard;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    const category = await categoryService.create(parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id: category.id };
  } catch (error) {
    return toError(error, "Failed to create category.");
  }
}

export async function updateCategoryAction(id: string, input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_CATEGORIES, "You don't have permission to manage categories.");
  if (!guard.ok) return guard;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await categoryService.update(id, parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update category.");
  }
}

export async function deleteCategoryAction(id: string): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_CATEGORIES, "You don't have permission to manage categories.");
  if (!guard.ok) return guard;
  try {
    await categoryService.delete(id, guard.user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete category.");
  }
}

/* ------------------------------- Tags ------------------------------ */

export async function createTagAction(input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_TAGS, "You don't have permission to manage tags.");
  if (!guard.ok) return guard;
  const parsed = tagSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "A tag name is required." };
  try {
    const tag = await tagService.create(parsed.data.name, guard.user.id);
    revalidate();
    return { ok: true, id: tag.id };
  } catch (error) {
    return toError(error, "Failed to create tag.");
  }
}

export async function deleteTagAction(id: string): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_TAGS, "You don't have permission to manage tags.");
  if (!guard.ok) return guard;
  try {
    await tagService.delete(id, guard.user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete tag.");
  }
}
