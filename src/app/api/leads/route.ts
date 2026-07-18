import type { NextRequest } from "next/server";

import { listLeadsHandler, createLeadHandler } from "@/features/leads/api/handlers";

export function GET(req: NextRequest) {
  return listLeadsHandler(req);
}

export function POST(req: NextRequest) {
  return createLeadHandler(req);
}
