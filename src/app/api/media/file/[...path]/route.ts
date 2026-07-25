import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/lib/db";
import { readLocalMedia } from "@/features/media/lib/storage";

type Ctx = { params: Promise<{ path: string[] }> };

/**
 * Serves locally-stored media (dev fallback when Cloudinary isn't configured).
 * Only files that have a matching `local` media row are served; production uses
 * Cloudinary secure URLs directly and never hits this route.
 */
export async function GET(_req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  const key = path.map(decodeURIComponent).join("/");

  const media = await db.media.findFirst({
    where: { cloudinaryId: key, provider: "local", deletedAt: null },
    select: { mimeType: true, originalName: true },
  });
  if (!media) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const buffer = await readLocalMedia(key);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": media.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${media.originalName.replace(/"/g, "")}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
