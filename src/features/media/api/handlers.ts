import type { NextRequest } from "next/server";

import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS, type Permission } from "@/lib/permissions";
import { mediaService } from "@/features/media/services/media-service";
import {
  mediaFilterSchema,
  updateMediaSchema,
  moveMediaSchema,
  setMediaTagsSchema,
} from "@/features/media/validation/schemas";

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

function collectFiles(form: FormData): File[] {
  const files: File[] = [];
  for (const value of [...form.getAll("files"), ...form.getAll("file")]) {
    if (value instanceof File && value.size > 0) files.push(value);
  }
  return files;
}

async function toBuffer(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}

/* ------------------------------- Upload ------------------------------- */

export const uploadMediaHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MEDIA_UPLOAD);
  const form = await req.formData();
  const files = collectFiles(form);
  if (files.length === 0) throw ApiError.badRequest("No files provided.");

  const folderId = (form.get("folderId") as string | null) || null;
  const alt = (form.get("alt") as string | null) || null;
  const tagsRaw = (form.get("tags") as string | null) || "";
  const tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);

  const uploaded = [];
  for (const file of files) {
    const buffer = await toBuffer(file);
    const media = await mediaService.uploadMedia(
      {
        buffer,
        mimeType: file.type || "application/octet-stream",
        originalName: file.name || "upload",
        folderId,
        alt,
        tags,
      },
      user.id
    );
    uploaded.push(media);
  }

  return apiSuccess(uploaded, { status: 201 });
});

/* ------------------------------- List --------------------------------- */

export const listMediaHandler = withApiHandler(async (req: NextRequest) => {
  await requirePermission(PERMISSIONS.MEDIA_VIEW);
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = mediaFilterSchema.parse(params);
  const result = await mediaService.listMedia(filter);
  return apiSuccess(result);
});

export const getMediaHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requirePermission(PERMISSIONS.MEDIA_VIEW);
  const media = await mediaService.getMedia(id);
  if (!media) throw ApiError.notFound("Media not found");
  const usage = await mediaService.getUsage(id);
  return apiSuccess({ ...media, usage });
});

/* ------------------------------- Patch -------------------------------- */

export const patchMediaHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MEDIA_EDIT);
  const body = await readJson(req);

  if (typeof body.action === "string") {
    switch (body.action) {
      case "move": {
        const { folderId } = moveMediaSchema.parse(body);
        await mediaService.moveMedia(id, folderId, user.id);
        return apiSuccess({ id });
      }
      case "tags": {
        const { tags } = setMediaTagsSchema.parse(body);
        await mediaService.setTags(id, tags, user.id);
        return apiSuccess({ id });
      }
      case "restore":
        await mediaService.restore(id, user.id);
        return apiSuccess({ id });
      default:
        throw ApiError.badRequest("Unknown action");
    }
  }

  const input = updateMediaSchema.parse(body);
  await mediaService.updateMedia(id, input, user.id);
  return apiSuccess({ id });
});

/* ------------------------------- Delete ------------------------------- */

export const deleteMediaHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MEDIA_DELETE);
  const hard = req.nextUrl.searchParams.get("hard") === "1";
  if (hard) {
    await mediaService.purge(id, user.id);
  } else {
    await mediaService.softDelete(id, user.id);
  }
  return apiSuccess({ id });
});

/* ------------------------------ Replace ------------------------------- */

export const replaceMediaHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MEDIA_EDIT);
  const form = await req.formData();
  const files = collectFiles(form);
  if (files.length === 0) throw ApiError.badRequest("No file provided.");
  const file = files[0];
  const media = await mediaService.replaceMedia(
    id,
    { buffer: await toBuffer(file), mimeType: file.type || "application/octet-stream", originalName: file.name || "upload" },
    user.id
  );
  return apiSuccess(media);
});
