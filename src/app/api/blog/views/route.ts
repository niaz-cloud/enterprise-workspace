import type { NextRequest } from "next/server";
import { createHash } from "node:crypto";

import { postService } from "@/features/blog/services/post-service";

/**
 * Public, unauthenticated view beacon. Called by the ViewTracker client
 * component so article pages themselves can stay statically generated (ISR).
 * The IP is hashed (never stored raw) for light per-article dedupe.
 */
export async function POST(req: NextRequest) {
  let slug: unknown;
  try {
    ({ slug } = await req.json());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof slug !== "string" || !slug) return new Response(null, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const ipHash = createHash("sha256").update(`${ip}:${slug}`).digest("hex").slice(0, 32);

  await postService.recordViewBySlug(slug, ipHash);
  return new Response(null, { status: 204 });
}
