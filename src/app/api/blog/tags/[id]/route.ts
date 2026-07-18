import type { NextRequest } from "next/server";

import { deleteTagHandler } from "@/features/blog/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteTagHandler(req, id);
}
