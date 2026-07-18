import type { NextRequest } from "next/server";

import {
  getApplicationHandler,
  patchApplicationHandler,
} from "@/features/careers/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return getApplicationHandler(req, id);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return patchApplicationHandler(req, id);
}
