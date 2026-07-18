import type { NextRequest } from "next/server";

import { updateApplicationStatusHandler } from "@/features/careers/api/handlers";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  return updateApplicationStatusHandler(req, id);
}
