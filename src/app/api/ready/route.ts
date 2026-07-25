import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

/**
 * Readiness probe: confirms the app can actually serve traffic, i.e. the
 * database is reachable. Used by Docker/Compose healthchecks and load
 * balancers to gate traffic and to know when it's safe to route requests
 * during rollout. Response body is deliberately minimal — no connection
 * string, no stack trace, no dependency versions.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ready" }, { status: 200 });
  } catch (error) {
    logger.error("Readiness check failed", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ status: "not_ready" }, { status: 503 });
  }
}
