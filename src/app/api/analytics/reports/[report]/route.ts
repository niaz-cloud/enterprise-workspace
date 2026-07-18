import type { NextRequest } from "next/server";

import { getCurrentUser } from "@/lib/auth-guard";
import { buildReport, reportToCsv } from "@/features/analytics/lib/report-builder";
import type { ReportKey } from "@/features/analytics/types";

const VALID: ReportKey[] = ["executive", "crm", "ats", "blog", "cms", "media", "notifications", "users"];

export async function GET(req: NextRequest, ctx: { params: Promise<{ report: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { report } = await ctx.params;
  if (!VALID.includes(report as ReportKey)) return new Response("Unknown report", { status: 404 });

  const format = req.nextUrl.searchParams.get("format") ?? "csv";
  if (format !== "csv") {
    // Excel/PDF are documented follow-ups; CSV opens cleanly in Excel/Sheets.
    return new Response("Only CSV export is currently supported.", { status: 400 });
  }

  const built = await buildReport(report as ReportKey);
  const csv = reportToCsv(built);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${built.filename}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
