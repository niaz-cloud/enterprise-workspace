import { db } from "@/lib/db";
import type { Prisma, LeadStatus } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import {
  LEAD_PAGE_SIZE_DEFAULT,
  LEAD_PAGE_SIZE_MAX,
} from "@/features/leads/lib/constants";
import type { LeadFilterInput } from "@/features/leads/validation/lead-schemas";
import type {
  LeadListItem,
  LeadDetail,
  LeadActivity,
  AssignableUser,
  DashboardMetrics,
} from "@/features/leads/types";

const assignableUserSelect = { id: true, name: true, email: true } as const;

function buildWhere(filter: LeadFilterInput): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {
    isArchived: filter.archived === "true",
  };

  if (filter.status) where.status = filter.status as LeadStatus;
  if (filter.industry) where.industry = filter.industry;
  if (filter.country) where.country = filter.country;
  if (filter.budget) where.estimatedBudget = filter.budget;

  if (filter.assignedUserId) {
    where.assignedUserId =
      filter.assignedUserId === "unassigned" ? null : filter.assignedUserId;
  }

  if (filter.search) {
    where.OR = [
      { fullName: { contains: filter.search, mode: "insensitive" } },
      { companyName: { contains: filter.search, mode: "insensitive" } },
      { email: { contains: filter.search, mode: "insensitive" } },
    ];
  }

  if (filter.dateFrom || filter.dateTo) {
    const createdAt: Prisma.DateTimeFilter = {};
    if (filter.dateFrom) {
      const from = new Date(filter.dateFrom);
      if (!Number.isNaN(from.getTime())) createdAt.gte = from;
    }
    if (filter.dateTo) {
      const to = new Date(filter.dateTo);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        createdAt.lte = to;
      }
    }
    if (createdAt.gte || createdAt.lte) where.createdAt = createdAt;
  }

  return where;
}

export const leadRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.LeadCreateInput) {
    return client.lead.create({ data });
  },

  async findRecentDuplicate(email: string, message: string, sinceMs: number) {
    return db.lead.findFirst({
      where: {
        email,
        message,
        createdAt: { gte: new Date(Date.now() - sinceMs) },
      },
      select: { id: true },
    });
  },

  async list(filter: LeadFilterInput): Promise<Paginated<LeadListItem>> {
    const where = buildWhere(filter);
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: LEAD_PAGE_SIZE_DEFAULT, maxPageSize: LEAD_PAGE_SIZE_MAX }
    );

    const orderBy: Prisma.LeadOrderByWithRelationInput = {
      [filter.sort ?? "createdAt"]: filter.order ?? "desc",
    };

    const [items, total] = await Promise.all([
      db.lead.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { assignedUser: { select: assignableUserSelect } },
      }),
      db.lead.count({ where }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findById(id: string): Promise<LeadDetail | null> {
    return db.lead.findUnique({
      where: { id },
      include: {
        assignedUser: { select: assignableUserSelect },
        notes: {
          orderBy: { createdAt: "desc" },
          include: { author: { select: assignableUserSelect } },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
          include: { changedBy: { select: assignableUserSelect } },
        },
      },
    });
  },

  update(
    client: Prisma.TransactionClient,
    id: string,
    data: Prisma.LeadUpdateInput
  ) {
    return client.lead.update({ where: { id }, data });
  },

  addStatusHistory(
    client: Prisma.TransactionClient,
    input: {
      leadId: string;
      oldStatus: LeadStatus | null;
      newStatus: LeadStatus;
      changedById: string | null;
    }
  ) {
    return client.leadStatusHistory.create({ data: input });
  },

  addNote(
    client: Prisma.TransactionClient,
    input: { leadId: string; authorId: string | null; note: string }
  ) {
    return client.leadNote.create({ data: input });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.lead.delete({ where: { id } });
  },

  async getAssignableUsers(): Promise<AssignableUser[]> {
    return db.user.findMany({
      where: { isActive: true },
      select: assignableUserSelect,
      orderBy: { name: "asc" },
    });
  },

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const grouped = await db.lead.groupBy({
      by: ["status"],
      where: { isArchived: false },
      _count: { _all: true },
    });

    const counts = new Map<string, number>(
      grouped.map((g) => [g.status, g._count._all])
    );
    const get = (s: string) => counts.get(s) ?? 0;
    const total = grouped.reduce((sum, g) => sum + g._count._all, 0);
    const won = get("WON");

    return {
      total,
      newLeads: get("NEW"),
      contacted: get("CONTACTED"),
      meetings: get("MEETING_SCHEDULED"),
      won,
      lost: get("LOST"),
      conversionRate: total > 0 ? Math.round((won / total) * 1000) / 10 : 0,
    };
  },

  getRecentLeads(limit: number): Promise<LeadListItem[]> {
    return db.lead.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { assignedUser: { select: assignableUserSelect } },
    });
  },

  getRecentActivities(limit: number): Promise<LeadActivity[]> {
    return db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { user: { select: assignableUserSelect } },
    });
  },

  getActivitiesForEntity(
    entity: string,
    entityId: string,
    limit = 50
  ): Promise<LeadActivity[]> {
    return db.activityLog.findMany({
      where: { entity, entityId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { user: { select: assignableUserSelect } },
    });
  },
};
