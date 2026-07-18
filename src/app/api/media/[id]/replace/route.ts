import type { NextRequest } from "next/server";

import { replaceMediaHandler } from "@/features/media/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return replaceMediaHandler(req, id);
}
