import { db } from "@/lib/db";
import type { Prisma, SalesStage } from "@/generated/prisma/client";
import { resolvePagination, buildPaginationMeta, type Paginated } from "@/lib/pagination";
import type { OpportunityCard, OpportunityListItem, OpportunityDetail } from "@/features/sales/types";
import type { OpportunityFilterInput } from "@/features/sales/validation/schemas";

/** Resolve display names for a set of user ids (owners are stored as plain ids). */
async function userNames(ids: (string | null | undefined)[]): Promise<Map<string, string>> {
  const clean = [...new Set(ids.filter((x): x is string => !!x))];
  if (clean.length === 0) return new Map();
  const users = await db.user.findMany({ where: { id: { in: clean } }, select: { id: true, name: true } });
  return new Map(users.map((u) => [u.id, u.name]));
}

export const opportunityRepository = {
  async board(filter: { search?: string; priority?: string; ownerId?: string } = {}): Promise<OpportunityCard[]> {
    const where: Prisma.OpportunityWhereInput = {};
    if (filter.priority) where.priority = filter.priority as never;
    if (filter.ownerId) where.ownerId = filter.ownerId;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { companyName: { contains: filter.search, mode: "insensitive" } },
      ];
    }
    const rows = await db.opportunity.findMany({ where, orderBy: [{ boardOrder: "asc" }, { createdAt: "asc" }] });
    const names = await userNames(rows.map((r) => r.ownerId));
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      companyName: r.companyName,
      value: r.value,
      currency: r.currency,
      probability: r.probability,
      priority: r.priority,
      stage: r.stage,
      expectedCloseDate: r.expectedCloseDate,
      ownerName: r.ownerId ? names.get(r.ownerId) ?? null : null,
      boardOrder: r.boardOrder,
    }));
  },

  async list(filter: OpportunityFilterInput): Promise<Paginated<OpportunityListItem>> {
    const where: Prisma.OpportunityWhereInput = {};
    if (filter.stage) where.stage = filter.stage;
    if (filter.priority) where.priority = filter.priority;
    if (filter.ownerId) where.ownerId = filter.ownerId;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { companyName: { contains: filter.search, mode: "insensitive" } },
      ];
    }
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 15, maxPageSize: 50 }
    );
    const [rows, total] = await Promise.all([
      db.opportunity.findMany({ where, orderBy: { updatedAt: "desc" }, skip, take }),
      db.opportunity.count({ where }),
    ]);
    const names = await userNames(rows.map((r) => r.ownerId));
    const items: OpportunityListItem[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      companyName: r.companyName,
      value: r.value,
      currency: r.currency,
      probability: r.probability,
      priority: r.priority,
      stage: r.stage,
      expectedCloseDate: r.expectedCloseDate,
      ownerName: r.ownerId ? names.get(r.ownerId) ?? null : null,
      boardOrder: r.boardOrder,
      industry: r.industry,
      source: r.source,
    }));
    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findRaw(id: string) {
    return db.opportunity.findUnique({ where: { id } });
  },

  async findDetail(id: string): Promise<OpportunityDetail | null> {
    const o = await db.opportunity.findUnique({
      where: { id },
      include: {
        stageHistory: { orderBy: { createdAt: "desc" }, take: 20 },
        activities: { orderBy: { createdAt: "desc" }, take: 30 },
        meetings: { orderBy: { scheduledAt: "desc" }, take: 20 },
        proposals: { select: { id: true, number: true, title: true, status: true, total: true, currency: true }, orderBy: { createdAt: "desc" } },
      },
    });
    if (!o) return null;
    const names = await userNames([o.ownerId, ...o.activities.map((a) => a.ownerId)]);
    const { stageHistory, activities, meetings, proposals, ...scalars } = o;
    return {
      ...scalars,
      ownerName: o.ownerId ? names.get(o.ownerId) ?? null : null,
      stageHistory,
      activities: activities.map((a) => ({ ...a, ownerName: a.ownerId ? names.get(a.ownerId) ?? null : null })),
      meetings,
      proposals,
    };
  },

  create(data: Prisma.OpportunityCreateInput) {
    return db.opportunity.create({ data });
  },
  update(id: string, data: Prisma.OpportunityUpdateInput) {
    return db.opportunity.update({ where: { id }, data });
  },
  delete(id: string) {
    return db.opportunity.delete({ where: { id } });
  },
  move(id: string, stage: SalesStage, boardOrder: number, probability: number) {
    return db.opportunity.update({ where: { id }, data: { stage, boardOrder, probability } });
  },
  async maxBoardOrder(stage: SalesStage): Promise<number> {
    const res = await db.opportunity.aggregate({ where: { stage }, _max: { boardOrder: true } });
    return res._max.boardOrder ?? 0;
  },
  addStageHistory(data: Prisma.OpportunityStageHistoryCreateInput) {
    return db.opportunityStageHistory.create({ data });
  },

  /** Read-only lead lookup used when converting a lead into an opportunity. */
  getLeadForConversion(leadId: string) {
    return db.lead.findUnique({
      where: { id: leadId },
      select: { companyName: true, fullName: true, email: true, phone: true, industry: true, source: true, assignedUserId: true },
    });
  },

  /** Users who can own deals (active, non-client). */
  listOwners() {
    return db.user.findMany({
      where: { isActive: true, role: { not: "CLIENT" } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  },
};
