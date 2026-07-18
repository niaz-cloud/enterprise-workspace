import type { NextRequest } from "next/server";

import { addNoteHandler } from "@/features/leads/api/handlers";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  return addNoteHandler(req, id);
}
