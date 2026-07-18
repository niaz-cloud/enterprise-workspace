import { NextResponse, type NextRequest } from "next/server";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { applicationService } from "@/features/careers/services/application-service";
import { readLocalFile } from "@/lib/storage";
import { logger } from "@/lib/logger";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await ctx.params;
  const attachment = await applicationService.getResumeAttachment(id);
  if (!attachment) {
    return new NextResponse("Resume not found", { status: 404 });
  }

  // Cloudinary files are served from their secure URL.
  if (attachment.provider === "cloudinary") {
    return NextResponse.redirect(attachment.url);
  }

  if (!attachment.storageKey) {
    return new NextResponse("Resume unavailable", { status: 404 });
  }

  const download = req.nextUrl.searchParams.get("download") === "1";
  const disposition = `${download ? "attachment" : "inline"}; filename="${attachment.filename.replace(/"/g, "")}"`;

  try {
    const buffer = await readLocalFile(attachment.storageKey);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": disposition,
        "Content-Length": String(attachment.size),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    logger.error("Failed to read resume file", { id, error: String(error) });
    return new NextResponse("Resume unavailable", { status: 404 });
  }
}
