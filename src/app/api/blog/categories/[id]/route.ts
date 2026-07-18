import type { NextRequest } from "next/server";

import { patchCategoryHandler, deleteCategoryHandler } from "@/features/blog/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchCategoryHandler(req, id);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteCategoryHandler(req, id);
}
