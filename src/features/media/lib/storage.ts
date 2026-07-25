import "server-only";

import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

import { logger } from "@/lib/logger";
import type { MediaKind } from "@/generated/prisma/client";
import { extensionForMime } from "@/features/media/lib/mime";

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;

const cloudinaryConfigured = Boolean(CLOUD_NAME && API_KEY && API_SECRET);

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: API_KEY,
    api_secret: API_SECRET,
    secure: true,
  });
}

export function isCloudinaryConfigured(): boolean {
  return cloudinaryConfigured;
}

// Local fallback root (dev only). Files are served through the public media
// file route, never statically from /public.
const LOCAL_ROOT = path.join(process.cwd(), "uploads");
const LOCAL_MEDIA_PREFIX = "media";

export type StoredMedia = {
  provider: "cloudinary" | "local";
  cloudinaryId: string;
  secureUrl: string;
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
  size: number;
};

export type FileToStore = {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
};

function safeName(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
}

function cloudinaryResourceType(kind: MediaKind): "image" | "video" | "raw" {
  if (kind === "IMAGE") return "image";
  if (kind === "VIDEO") return "video";
  return "raw";
}

/**
 * Persists an uploaded file and returns storage metadata. Uses Cloudinary when
 * configured (production); otherwise writes to a local uploads directory (dev
 * fallback) so the whole module remains testable without credentials.
 */
export async function storeMedia(
  file: FileToStore,
  kind: MediaKind,
  folder = "library"
): Promise<StoredMedia> {
  if (cloudinaryConfigured) {
    const dataUri = `data:${file.mimeType};base64,${file.buffer.toString("base64")}`;
    // SVGs must be uploaded as image; delivering them requires an account flag,
    // but storage works regardless.
    const result = await cloudinary.uploader.upload(dataUri, {
      resource_type: "auto",
      // Only affects the folder prefix for newly uploaded assets — existing
      // Cloudinary public_ids already stored in the database keep their
      // original "nexoratech/..." prefix and remain valid/unaffected.
      folder: `midvoy/${folder}`,
      use_filename: true,
      unique_filename: true,
    });

    const isImage = result.resource_type === "image";
    const isVideo = result.resource_type === "video";
    let thumbnailUrl: string | null = null;
    if (isImage) {
      thumbnailUrl = cloudinary.url(result.public_id, {
        width: 400,
        height: 400,
        crop: "fill",
        quality: "auto",
        fetch_format: "auto",
        secure: true,
      });
    } else if (isVideo) {
      thumbnailUrl = cloudinary.url(`${result.public_id}.jpg`, {
        resource_type: "video",
        width: 400,
        height: 400,
        crop: "fill",
        secure: true,
      });
    }

    return {
      provider: "cloudinary",
      cloudinaryId: result.public_id,
      secureUrl: result.secure_url,
      thumbnailUrl,
      width: result.width ?? null,
      height: result.height ?? null,
      size: result.bytes ?? file.buffer.length,
    };
  }

  // ---- Local fallback ----
  const ext = extensionForMime(file.mimeType, file.originalName);
  const key = `${LOCAL_MEDIA_PREFIX}/${randomUUID()}-${safeName(file.originalName)}${
    ext && !file.originalName.toLowerCase().endsWith(`.${ext}`) ? `.${ext}` : ""
  }`;
  const target = path.join(LOCAL_ROOT, key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, file.buffer);
  logger.info("Media stored locally (Cloudinary not configured)", { key });

  const url = `/api/media/file/${key.split("/").map(encodeURIComponent).join("/")}`;
  return {
    provider: "local",
    cloudinaryId: key,
    secureUrl: url,
    thumbnailUrl: kind === "IMAGE" ? url : null,
    width: null,
    height: null,
    size: file.buffer.length,
  };
}

export async function removeMedia(
  provider: string,
  cloudinaryId: string,
  kind: MediaKind
): Promise<void> {
  try {
    if (provider === "cloudinary") {
      await cloudinary.uploader.destroy(cloudinaryId, {
        resource_type: cloudinaryResourceType(kind),
      });
    } else {
      const resolved = path.join(LOCAL_ROOT, cloudinaryId);
      if (resolved.startsWith(LOCAL_ROOT)) await fs.unlink(resolved).catch(() => {});
    }
  } catch (error) {
    logger.warn("Failed to remove stored media", { provider, cloudinaryId, error: String(error) });
  }
}

/** Reads a locally-stored media file for the public file route. */
export async function readLocalMedia(key: string): Promise<Buffer> {
  const resolved = path.join(LOCAL_ROOT, key);
  if (!resolved.startsWith(LOCAL_ROOT + path.sep)) {
    throw new Error("Invalid media key");
  }
  return fs.readFile(resolved);
}
