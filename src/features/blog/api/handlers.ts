import type { NextRequest } from "next/server";

import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS, type Permission } from "@/lib/permissions";
import { postService } from "@/features/blog/services/post-service";
import { categoryService } from "@/features/blog/services/category-service";
import { tagService } from "@/features/blog/services/tag-service";
import { authorService } from "@/features/blog/services/author-service";
import {
  createPostSchema,
  updatePostSchema,
  postFilterSchema,
  publishPostSchema,
  categorySchema,
  tagSchema,
  authorSchema,
} from "@/features/blog/validation/schemas";

async function requirePermission(permission: Permission) {
  const { user, authorized } = await checkPermission(permission);
  if (!user) throw ApiError.unauthorized();
  if (!authorized) throw ApiError.forbidden();
  return user;
}

async function readJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/* ------------------------------- Posts ------------------------------ */

export const listPostsHandler = withApiHandler(async (req: NextRequest) => {
  await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = postFilterSchema.parse(params);
  return apiSuccess(await postService.listPosts(filter));
});

export const createPostHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const input = createPostSchema.parse(await readJson(req));
  const post = await postService.createPost(input, user.id);
  return apiSuccess(post, { status: 201 });
});

export const getPostHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const post = await postService.getPost(id);
  if (!post) throw ApiError.notFound("Post not found");
  return apiSuccess(post);
});

export const patchPostHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const body = await readJson(req);

  if (typeof body.action === "string") {
    switch (body.action) {
      case "publish": {
        await requirePermission(PERMISSIONS.PUBLISH_BLOG);
        const { publishedAt } = publishPostSchema.parse(body);
        const res = await postService.publish(id, publishedAt || undefined, user.id);
        return apiSuccess({ id, status: res.status });
      }
      case "unpublish":
        await requirePermission(PERMISSIONS.PUBLISH_BLOG);
        await postService.setStatus(id, "DRAFT", user.id);
        return apiSuccess({ id });
      case "archive":
        await requirePermission(PERMISSIONS.PUBLISH_BLOG);
        await postService.setStatus(id, "ARCHIVED", user.id);
        return apiSuccess({ id });
      case "restore":
        await requirePermission(PERMISSIONS.PUBLISH_BLOG);
        await postService.setStatus(id, "DRAFT", user.id);
        return apiSuccess({ id });
      case "duplicate": {
        const dup = await postService.duplicate(id, user.id);
        return apiSuccess(dup, { status: 201 });
      }
      default:
        throw ApiError.badRequest("Unknown action");
    }
  }

  const input = updatePostSchema.parse(body);
  await postService.updatePost(id, input, user.id);
  return apiSuccess({ id });
});

export const deletePostHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.DELETE_BLOG);
  await postService.deletePost(id, user.id);
  return apiSuccess({ id });
});

/* ---------------------------- Categories --------------------------- */

export const listCategoriesHandler = withApiHandler(async () => {
  await requirePermission(PERMISSIONS.MANAGE_BLOG);
  return apiSuccess(await categoryService.list());
});

export const createCategoryHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_CATEGORIES);
  const input = categorySchema.parse(await readJson(req));
  const category = await categoryService.create(input, user.id);
  return apiSuccess(category, { status: 201 });
});

export const patchCategoryHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_CATEGORIES);
  const input = categorySchema.parse(await readJson(req));
  await categoryService.update(id, input, user.id);
  return apiSuccess({ id });
});

export const deleteCategoryHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_CATEGORIES);
  await categoryService.delete(id, user.id);
  return apiSuccess({ id });
});

/* ------------------------------- Tags ------------------------------ */

export const listTagsHandler = withApiHandler(async () => {
  await requirePermission(PERMISSIONS.MANAGE_BLOG);
  return apiSuccess(await tagService.list());
});

export const createTagHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_TAGS);
  const input = tagSchema.parse(await readJson(req));
  const tag = await tagService.create(input.name, user.id);
  return apiSuccess(tag, { status: 201 });
});

export const deleteTagHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_TAGS);
  await tagService.delete(id, user.id);
  return apiSuccess({ id });
});

/* ------------------------------ Authors ---------------------------- */

export const listAuthorsHandler = withApiHandler(async () => {
  await requirePermission(PERMISSIONS.MANAGE_BLOG);
  return apiSuccess(await authorService.list());
});

export const createAuthorHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const input = authorSchema.parse(await readJson(req));
  const author = await authorService.create(input, user.id);
  return apiSuccess(author, { status: 201 });
});

export const patchAuthorHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_BLOG);
  const input = authorSchema.parse(await readJson(req));
  await authorService.update(id, input, user.id);
  return apiSuccess({ id });
});

export const deleteAuthorHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_BLOG);
  await authorService.delete(id, user.id);
  return apiSuccess({ id });
});
