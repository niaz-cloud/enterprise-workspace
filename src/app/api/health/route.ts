import { NextResponse } from "next/server";

/**
 * Liveness probe: confirms the Node process is up and able to handle
 * requests. Deliberately does not touch the database — that's /api/ready's
 * job — so a slow/unreachable DB never causes an orchestrator to kill and
 * restart an otherwise-healthy container.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ status: "ok" }, { status: 200 });
}
