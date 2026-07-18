import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import {
  ENTITIES_FOR_MODULE,
  moduleForEntity,
  humanizeAction,
} from "@/features/notifications/lib/activity-format";
import type { ActivityItem } from "@/features/notifications/types";
import type { ActivityFilterInput } from "@/features/notifications/validation/schemas";

const activityInclude = {
  user: { select: { name: true } },
} satisfies Prisma.ActivityLogInclude;

type ActivityRow = Prisma.ActivityLogGetPayload<{ include: typeof activityInclude }>;

function toItem(row: ActivityRow): ActivityItem {
  return {
    id: row.id,
    entity: row.entity,
    entityId: row.entityId,
    action: row.action,
    module: moduleForEntity(row.entity),
    label: humanizeAction(row.action),
    actorName: row.user?.name ?? null,
    metadata: row.metadata,
    createdAt: row.createdAt,
  };
}

export const activityRepository = {
  /** Cross-module activity timeline with a single actor join (no N+1). */
  async list(filter: ActivityFilterInput): Promise<Paginated<ActivityItem>> {
    const where: Prisma.ActivityLogWhereInput = {};

    if (filter.module) where.entity = { in: ENTITIES_FOR_MODULE[filter.module] };
    if (filter.userId) where.userId = filter.userId;
    if (filter.action) where.action = { contains: filter.action, mode: "insensitive" };
    if (filter.dateFrom || filter.dateTo) {
      const createdAt: Prisma.DateTimeFilter = {};
      if (filter.dateFrom) createdAt.gte = new Date(filter.dateFrom);
      if (filter.dateTo) createdAt.lte = new Date(`${filter.dateTo}T23:59:59`);
      where.createdAt = createdAt;
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 30, maxPageSize: 100 }
    );

    const [rows, total] = await Promise.all([
      db.activityLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: activityInclude,
      }),
      db.activityLog.count({ where }),
    ]);

    return { items: rows.map(toItem), meta: buildPaginationMeta(total, page, pageSize) };
  },

  /** Recent activity for the dashboard feed. */
  async recent(take = 8): Promise<ActivityItem[]> {
    const rows = await db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take,
      include: activityInclude,
    });
    return rows.map(toItem);
  },

  /** Distinct actors that have logged activity (for the filter dropdown). */
  listActors(): Promise<{ id: string; name: string }[]> {
    return db.user.findMany({
      where: { activities: { some: {} } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  },
};
