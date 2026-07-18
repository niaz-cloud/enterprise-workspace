import type { NextRequest } from "next/server";

import {
  listApplicationsHandler,
  createApplicationHandler,
} from "@/features/careers/api/handlers";

export function GET(req: NextRequest) {
  return listApplicationsHandler(req);
}

export function POST(req: NextRequest) {
  return createApplicationHandler(req);
}
