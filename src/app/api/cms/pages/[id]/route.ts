import type { NextRequest } from "next/server";

import {
  getPageHandler,
  patchPageHandler,
  deletePageHandler,
} from "@/features/cms/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getPageHandler(req, id);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchPageHandler(req, id);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deletePageHandler(req, id);
}
