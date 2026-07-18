import type { NextRequest } from "next/server";

import { reorderSectionsHandler } from "@/features/cms/api/handlers";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  return reorderSectionsHandler(req, id);
}
