"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireBlog } from "@/features/blog/lib/guard";
import { authorService } from "@/features/blog/services/author-service";
import { authorSchema } from "@/features/blog/validation/schemas";
import type { BlogActionResult } from "@/features/blog/actions/post-actions";

function revalidate() {
  revalidatePath("/admin/blog/authors");
  revalidatePath("/blog");
}

function toError(error: unknown, fallback: string): BlogActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

export async function createAuthorAction(input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  const parsed = authorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    const author = await authorService.create(parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id: author.id };
  } catch (error) {
    return toError(error, "Failed to create author.");
  }
}

export async function updateAuthorAction(id: string, input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  const parsed = authorSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await authorService.update(id, parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update author.");
  }
}

export async function deleteAuthorAction(id: string): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  try {
    await authorService.delete(id, guard.user.id);
    revalidate();
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete author.");
  }
}
