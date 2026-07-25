import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

import { logger } from "@/lib/logger";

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

export function isCloudStorageConfigured(): boolean {
  return cloudinaryConfigured;
}

// Local fallback lives outside /public so files are only served through the
// admin-gated download route, never statically.
const LOCAL_ROOT = path.join(process.cwd(), "uploads");

export type StoredFile = {
  provider: "cloudinary" | "local";
  url: string;
  storageKey: string;
};

export type FileToStore = {
  buffer: Buffer;
  filename: string;
  mimeType: string;
};

function safeName(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
}

/**
 * Persists a file. Uses Cloudinary when configured; otherwise writes to a local
 * uploads directory (dev fallback). The returned `url` is a direct secure URL
 * for Cloudinary, or the local storage key for the filesystem provider (served
 * via the admin download route).
 */
export async function saveFile(
  file: FileToStore,
  folder = "resumes"
): Promise<StoredFile> {
  if (cloudinaryConfigured) {
    const dataUri = `data:${file.mimeType};base64,${file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      resource_type: "auto",
      // Only affects the folder prefix for newly uploaded files — existing
      // Cloudinary public_ids already stored in the database keep their
      // original "nexoratech/..." prefix and remain valid/unaffected.
      folder: `midvoy/${folder}`,
      use_filename: true,
      unique_filename: true,
    });
    return {
      provider: "cloudinary",
      url: result.secure_url,
      storageKey: result.public_id,
    };
  }

  const key = `${folder}/${randomUUID()}-${safeName(file.filename)}`;
  const target = path.join(LOCAL_ROOT, key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, file.buffer);
  logger.info("File stored locally (Cloudinary not configured)", { key });
  return { provider: "local", url: key, storageKey: key };
}

export async function deleteFile(provider: string, storageKey: string): Promise<void> {
  try {
    if (provider === "cloudinary") {
      await cloudinary.uploader.destroy(storageKey, { resource_type: "raw" }).catch(async () => {
        await cloudinary.uploader.destroy(storageKey);
      });
    } else {
      await fs.unlink(path.join(LOCAL_ROOT, storageKey)).catch(() => {});
    }
  } catch (error) {
    logger.warn("Failed to delete stored file", { provider, storageKey, error: String(error) });
  }
}

/** Reads a locally-stored file for streaming through the download route. */
export async function readLocalFile(storageKey: string): Promise<Buffer> {
  const resolved = path.join(LOCAL_ROOT, storageKey);
  // Prevent path traversal outside the uploads root.
  if (!resolved.startsWith(LOCAL_ROOT)) {
    throw new Error("Invalid storage key");
  }
  return fs.readFile(resolved);
}
