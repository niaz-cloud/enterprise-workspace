import type { NextRequest } from "next/server";

import { addApplicationNoteHandler } from "@/features/careers/api/handlers";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  return addApplicationNoteHandler(req, id);
}
