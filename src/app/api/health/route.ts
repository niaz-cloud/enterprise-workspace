import { NextResponse } from "next/server";

/**
 * Liveness probe: confirms the Node process is up and able to handle
 * requests. Database availability is checked separately by /api/ready.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ status: "ok" }, { status: 200 });
}
