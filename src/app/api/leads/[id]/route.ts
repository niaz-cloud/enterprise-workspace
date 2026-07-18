import type { NextRequest } from "next/server";

import {
  getLeadHandler,
  patchLeadHandler,
  deleteLeadHandler,
} from "@/features/leads/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getLeadHandler(req, id);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchLeadHandler(req, id);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteLeadHandler(req, id);
}
