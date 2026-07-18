import { db } from "@/lib/db";

/**
 * Resolves media IDs to their public URLs by reading the existing Media table.
 * Read-only — the Media Library is never modified by the blog module. Blog
 * records reference media by ID (BlogPost.featuredImageId, Author.photoMediaId,
 * image blocks); this turns those IDs into URLs at read time.
 */
export async function getMediaUrlMap(
  ids: (string | null | undefined)[]
): Promise<Map<string, string>> {
  const clean = [...new Set(ids.filter((x): x is string => !!x))];
  if (clean.length === 0) return new Map();
  const rows = await db.media.findMany({
    where: { id: { in: clean } },
    select: { id: true, secureUrl: true },
  });
  return new Map(rows.map((r) => [r.id, r.secureUrl]));
}

export async function getMediaUrl(id: string | null | undefined): Promise<string | null> {
  if (!id) return null;
  const row = await db.media.findUnique({ where: { id }, select: { secureUrl: true } });
  return row?.secureUrl ?? null;
}
