import type { NextRequest } from "next/server";

import {
  getJobHandler,
  patchJobHandler,
  deleteJobHandler,
} from "@/features/careers/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getJobHandler(req, id);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchJobHandler(req, id);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return deleteJobHandler(req, id);
}
