import type { NextRequest } from "next/server";

import { patchSectionHandler, deleteSectionHandler } from "@/features/cms/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchSectionHandler(req, id);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteSectionHandler(req, id);
}
