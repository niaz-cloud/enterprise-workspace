import type { NextRequest } from "next/server";

import { putSeoHandler } from "@/features/cms/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return putSeoHandler(req, id);
}
