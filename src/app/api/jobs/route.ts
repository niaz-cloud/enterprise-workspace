import type { NextRequest } from "next/server";

import { listJobsHandler, createJobHandler } from "@/features/careers/api/handlers";

export function GET(req: NextRequest) {
  return listJobsHandler(req);
}

export function POST(req: NextRequest) {
  return createJobHandler(req);
}
