import { db } from "@/lib/db";
import { STAGE_LABEL } from "@/features/sales/lib/constants";
import type { NameValue, SeriesPoint } from "@/features/analytics/types";
import type { SalesStage } from "@/generated/prisma/client";

const MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "short" });
const STAGE_ORDER: SalesStage[] = ["NEW_LEAD", "CONTACTED", "DISCOVERY", "QUALIFIED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"];

function bucketMoneyByMonth(rows: { value: number; when: Date }[]): SeriesPoint[] {
  const now = new Date();
  const order: { key: string; label: string }[] = [];
  const index = new Map<string, number>();
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    index.set(key, order.length);
    order.push({ key, label: MONTH_FMT.format(d) });
  }
  const totals = new Array(order.length).fill(0);
  for (const r of rows) {
    const d = new Date(r.when);
    const idx = index.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (idx !== undefined) totals[idx] += r.value;
  }
  return order.map((o, i) => ({ label: o.label, value: totals[i] }));
}

async function ownerNames(ids: (string | null)[]): Promise<Map<string, string>> {
  const clean = [...new Set(ids.filter((x): x is string => !!x))];
  if (!clean.length) return new Map();
  const users = await db.user.findMany({ where: { id: { in: clean } }, select: { id: true, name: true } });
  return new Map(users.map((u) => [u.id, u.name]));
}

export const salesAnalyticsRepository = {
  async dashboard() {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);

    const [openDeals, wonAgg, won, lost, total, wonRows] = await Promise.all([
      db.opportunity.findMany({ where: { stage: { notIn: ["WON", "LOST"] } }, select: { value: true, probability: true } }),
      db.opportunity.aggregate({ where: { stage: "WON" }, _sum: { value: true }, _avg: { value: true } }),
      db.opportunity.count({ where: { stage: "WON" } }),
      db.opportunity.count({ where: { stage: "LOST" } }),
      db.opportunity.count(),
      db.opportunity.findMany({ where: { stage: "WON" }, select: { value: true, createdAt: true, updatedAt: true } }),
    ]);

    const pipelineValue = openDeals.reduce((s, o) => s + o.value, 0);
    const expectedRevenue = Math.round(openDeals.reduce((s, o) => s + (o.value * o.probability) / 100, 0));
    const closedRevenue = wonAgg._sum.value ?? 0;
    const avgDealSize = Math.round(wonAgg._avg.value ?? 0);
    const closed = won + lost;
    const conversionRate = closed > 0 ? Math.round((won / closed) * 1000) / 10 : 0;

    // Average sales cycle (days) from won deals (created → closed proxy via updatedAt).
    const cycles = wonRows.map((r) => (new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()) / 86_400_000).filter((d) => d >= 0);
    const avgSalesCycle = cycles.length ? Math.round(cycles.reduce((a, b) => a + b, 0) / cycles.length) : 0;
    const salesVelocity = avgSalesCycle > 0 ? Math.round((openDeals.length * avgDealSize * (conversionRate / 100)) / avgSalesCycle) : 0;

    const monthlyRevenue = bucketMoneyByMonth(wonRows.filter((r) => new Date(r.updatedAt) >= since).map((r) => ({ value: r.value, when: r.updatedAt })));

    return {
      pipelineValue,
      expectedRevenue,
      closedRevenue,
      dealsWon: won,
      dealsLost: lost,
      totalDeals: total,
      conversionRate,
      avgDealSize,
      forecast: expectedRevenue + closedRevenue,
      salesVelocity,
      avgSalesCycle,
      monthlyRevenue,
    };
  },

  async analytics() {
    const since = new Date();
    since.setMonth(since.getMonth() - 11, 1);

    const [sources, lossRows, stageRows, industryRows, ownerRows, wonRows] = await Promise.all([
      db.opportunity.groupBy({ by: ["source"], _count: { _all: true } }),
      db.opportunity.groupBy({ by: ["lostReason"], where: { stage: "LOST", lostReason: { not: null } }, _count: { _all: true } }),
      db.opportunity.groupBy({ by: ["stage"], _sum: { value: true } }),
      db.opportunity.groupBy({ by: ["industry"], where: { industry: { not: null } }, _sum: { value: true } }),
      db.opportunity.groupBy({ by: ["ownerId"], where: { stage: "WON", ownerId: { not: null } }, _sum: { value: true }, orderBy: { _sum: { value: "desc" } }, take: 6 }),
      db.opportunity.findMany({ where: { stage: "WON", updatedAt: { gte: since } }, select: { value: true, updatedAt: true } }),
    ]);

    const names = await ownerNames(ownerRows.map((r) => r.ownerId));
    const stageMap = new Map(stageRows.map((r) => [r.stage, r._sum.value ?? 0]));

    return {
      revenueTrend: bucketMoneyByMonth(wonRows.map((r) => ({ value: r.value, when: r.updatedAt }))),
      leadSources: sources.map((r) => ({ name: r.source ?? "Unknown", value: r._count._all })).sort((a, b) => b.value - a.value) as NameValue[],
      lossReasons: lossRows.map((r) => ({ name: r.lostReason ?? "—", value: r._count._all })) as NameValue[],
      pipelineDistribution: STAGE_ORDER.map((s) => ({ name: STAGE_LABEL[s], value: stageMap.get(s) ?? 0 })) as NameValue[],
      industryBreakdown: industryRows.map((r) => ({ name: r.industry ?? "Other", value: r._sum.value ?? 0 })).sort((a, b) => b.value - a.value).slice(0, 8) as NameValue[],
      salesPerformance: ownerRows.map((r) => ({ name: names.get(r.ownerId as string) ?? "—", value: r._sum.value ?? 0 })) as NameValue[],
    };
  },
};
