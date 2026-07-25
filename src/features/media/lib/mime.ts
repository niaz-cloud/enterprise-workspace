/**
 * MIME/type helpers. Client-safe: uses `import type` for the Prisma enum and a
 * local string-literal mirror so this can be imported by Client Components.
 */
import type { MediaKind } from "@/generated/prisma/client";

export const MEDIA_KINDS = {
  IMAGE: "IMAGE",
  VIDEO: "VIDEO",
  PDF: "PDF",
  DOCUMENT: "DOCUMENT",
  ARCHIVE: "ARCHIVE",
  OTHER: "OTHER",
} as const satisfies Record<string, MediaKind>;

/** Max upload size (bytes). Cloudinary free tier caps ~10MB for raw; keep 25MB. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/**
 * Allowed MIME types → default extension. Anything else is rejected.
 *
 * image/svg+xml is deliberately NOT allowed: local-provider media is served
 * inline (same-origin, Content-Disposition: inline) from
 * /api/media/file/[...path], and an SVG can carry an embedded <script> —
 * accepting SVG uploads there is a stored-XSS vector. Any already-stored SVG
 * rows are still classified correctly by kindForMime below; this only blocks
 * new uploads.
 */
export const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export function isAllowedMime(mime: string): boolean {
  return mime in ALLOWED_MIME_TYPES;
}

export function kindForMime(mime: string): MediaKind {
  if (mime === "image/svg+xml") return MEDIA_KINDS.IMAGE;
  if (mime.startsWith("image/")) return MEDIA_KINDS.IMAGE;
  if (mime.startsWith("video/")) return MEDIA_KINDS.VIDEO;
  if (mime === "application/pdf") return MEDIA_KINDS.PDF;
  if (mime === "application/msword" || mime.includes("wordprocessingml")) return MEDIA_KINDS.DOCUMENT;
  if (mime === "application/zip" || mime === "application/x-zip-compressed") return MEDIA_KINDS.ARCHIVE;
  return MEDIA_KINDS.OTHER;
}

export function extensionForMime(mime: string, fallbackName = ""): string {
  if (ALLOWED_MIME_TYPES[mime]) return ALLOWED_MIME_TYPES[mime];
  const dot = fallbackName.lastIndexOf(".");
  return dot >= 0 ? fallbackName.slice(dot + 1).toLowerCase() : "";
}

/** Human-readable file size. */
export function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export const MEDIA_KIND_LABELS: Record<MediaKind, string> = {
  IMAGE: "Image",
  VIDEO: "Video",
  PDF: "PDF",
  DOCUMENT: "Document",
  ARCHIVE: "Archive",
  OTHER: "File",
};
