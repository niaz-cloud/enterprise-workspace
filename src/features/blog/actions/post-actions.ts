"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireBlog } from "@/features/blog/lib/guard";
import { postService } from "@/features/blog/services/post-service";
import {
  createPostSchema,
  updatePostSchema,
  publishPostSchema,
  blogSeoSchema,
} from "@/features/blog/validation/schemas";

export type BlogActionResult =
  | { ok: true; id?: string; status?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

function revalidate(slug?: string, categorySlugs: string[] = [], tagSlugs: string[] = []) {
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/blog/${slug}`);
  for (const s of categorySlugs) revalidatePath(`/blog/category/${s}`);
  for (const s of tagSlugs) revalidatePath(`/blog/tag/${s}`);
}

function toError(error: unknown, fallback: string): BlogActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

export async function createPostAction(input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  const parsed = createPostSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    const post = await postService.createPost(parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id: post.id };
  } catch (error) {
    return toError(error, "Failed to create post.");
  }
}

export async function updatePostAction(id: string, input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  const parsed = updatePostSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await postService.updatePost(id, parsed.data, guard.user.id);
    revalidate(parsed.data.slug);
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to save post.");
  }
}

export async function publishPostAction(id: string, input?: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.PUBLISH_BLOG, "You don't have permission to publish.");
  if (!guard.ok) return guard;
  const parsed = publishPostSchema.safeParse(input ?? {});
  if (!parsed.success) return { ok: false, error: "Invalid publish date." };
  try {
    const { status } = await postService.publish(id, parsed.data.publishedAt || undefined, guard.user.id);
    revalidate();
    return { ok: true, id, status };
  } catch (error) {
    return toError(error, "Failed to publish post.");
  }
}

async function lifecycle(
  id: string,
  permission: (typeof PERMISSIONS)[keyof typeof PERMISSIONS],
  fn: (userId: string) => Promise<unknown>,
  fallback: string
): Promise<BlogActionResult> {
  const guard = await requireBlog(permission);
  if (!guard.ok) return guard;
  try {
    await fn(guard.user.id);
    const info = await postService.revalidationInfo(id);
    revalidate(info?.slug, info?.categorySlugs, info?.tagSlugs);
    return { ok: true, id };
  } catch (error) {
    return toError(error, fallback);
  }
}

export async function unpublishPostAction(id: string) {
  return lifecycle(id, PERMISSIONS.PUBLISH_BLOG, (uid) => postService.setStatus(id, "DRAFT", uid), "Failed to unpublish.");
}
export async function archivePostAction(id: string) {
  return lifecycle(id, PERMISSIONS.PUBLISH_BLOG, (uid) => postService.setStatus(id, "ARCHIVED", uid), "Failed to archive.");
}
export async function restorePostAction(id: string) {
  return lifecycle(id, PERMISSIONS.PUBLISH_BLOG, (uid) => postService.setStatus(id, "DRAFT", uid), "Failed to restore.");
}

export async function duplicatePostAction(id: string): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  try {
    const post = await postService.duplicate(id, guard.user.id);
    revalidate();
    return { ok: true, id: post.id };
  } catch (error) {
    return toError(error, "Failed to duplicate post.");
  }
}

export async function deletePostAction(id: string): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.DELETE_BLOG, "You don't have permission to delete.");
  if (!guard.ok) return guard;
  try {
    const info = await postService.revalidationInfo(id);
    await postService.deletePost(id, guard.user.id);
    revalidate(info?.slug, info?.categorySlugs, info?.tagSlugs);
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete post.");
  }
}

export async function updatePostSeoAction(postId: string, input: unknown): Promise<BlogActionResult> {
  const guard = await requireBlog(PERMISSIONS.MANAGE_BLOG);
  if (!guard.ok) return guard;
  const parsed = blogSeoSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await postService.updateSeo(postId, parsed.data, guard.user.id);
    revalidate();
    return { ok: true, id: postId };
  } catch (error) {
    return toError(error, "Failed to update SEO.");
  }
}
