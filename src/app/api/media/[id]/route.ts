import type { NextRequest } from "next/server";

import {
  getMediaHandler,
  patchMediaHandler,
  deleteMediaHandler,
} from "@/features/media/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getMediaHandler(req, id);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchMediaHandler(req, id);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteMediaHandler(req, id);
}
