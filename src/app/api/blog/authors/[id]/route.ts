import type { NextRequest } from "next/server";

import { patchAuthorHandler, deleteAuthorHandler } from "@/features/blog/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchAuthorHandler(req, id);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteAuthorHandler(req, id);
}
