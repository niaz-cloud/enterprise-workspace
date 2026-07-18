import type { NextRequest } from "next/server";

import { getPostHandler, patchPostHandler, deletePostHandler } from "@/features/blog/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getPostHandler(req, id);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchPostHandler(req, id);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deletePostHandler(req, id);
}
