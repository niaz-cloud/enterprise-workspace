import { db } from "@/lib/db";
import type { Prisma, Role } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import type {
  EmitInput,
  NotificationListItem,
} from "@/features/notifications/types";
import type { NotificationFilterInput } from "@/features/notifications/validation/schemas";

const recipientInclude = {
  notification: { include: { createdBy: { select: { name: true } } } },
} satisfies Prisma.NotificationRecipientInclude;

type RecipientRow = Prisma.NotificationRecipientGetPayload<{ include: typeof recipientInclude }>;

function toItem(row: RecipientRow): NotificationListItem {
  const n = row.notification;
  return {
    id: row.id,
    notificationId: n.id,
    type: n.type,
    priority: n.priority,
    module: n.module,
    title: n.title,
    body: n.body,
    url: n.url,
    entityType: n.entityType,
    entityId: n.entityId,
    metadata: n.metadata,
    actorName: n.createdBy?.name ?? null,
    isRead: row.readAt !== null,
    isArchived: row.archivedAt !== null,
    createdAt: row.createdAt,
  };
}

/** Builds the per-user WHERE for a recipient list (soft-delete always excluded). */
function recipientWhere(userId: string, filter: NotificationFilterInput): Prisma.NotificationRecipientWhereInput {
  const where: Prisma.NotificationRecipientWhereInput = {
    userId,
    deletedAt: null,
    notification: { deletedAt: null },
  };

  if (filter.status === "unread") {
    where.readAt = null;
    where.archivedAt = null;
  } else if (filter.status === "archived") {
    where.archivedAt = { not: null };
  } else {
    where.archivedAt = null;
  }

  const notif: Prisma.NotificationWhereInput = { deletedAt: null };
  if (filter.module) notif.module = filter.module;
  if (filter.search) {
    notif.OR = [
      { title: { contains: filter.search, mode: "insensitive" } },
      { body: { contains: filter.search, mode: "insensitive" } },
    ];
  }
  where.notification = notif;

  return where;
}

export const notificationRepository = {
  /** Active users holding any of the given roles (optionally excluding one). */
  listActiveRecipientsByRoles(
    roles: Role[],
    excludeUserId?: string | null
  ): Promise<{ id: string; email: string; name: string }[]> {
    return db.user.findMany({
      where: {
        role: { in: roles },
        isActive: true,
        ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
      },
      select: { id: true, email: true, name: true },
    });
  },

  /** Contact details for explicitly targeted recipients. */
  listUserContacts(ids: string[]): Promise<{ id: string; email: string; name: string }[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return db.user.findMany({
      where: { id: { in: ids }, isActive: true },
      select: { id: true, email: true, name: true },
    });
  },

  /** Create one notification and fan it out to recipients in a single write. */
  createWithRecipients(input: EmitInput, recipientIds: string[]) {
    return db.notification.create({
      data: {
        type: input.type ?? "INFO",
        priority: input.priority ?? "MEDIUM",
        module: input.module,
        title: input.title,
        body: input.body,
        url: input.url ?? null,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        ...(input.actorId ? { createdBy: { connect: { id: input.actorId } } } : {}),
        recipients: {
          createMany: { data: recipientIds.map((userId) => ({ userId })) },
        },
      },
      include: { recipients: { select: { userId: true } } },
    });
  },

  async listForUser(userId: string, filter: NotificationFilterInput): Promise<Paginated<NotificationListItem>> {
    const where = recipientWhere(userId, filter);
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 15, maxPageSize: 50 }
    );

    const [rows, total] = await Promise.all([
      db.notificationRecipient.findMany({
        where,
        orderBy: { createdAt: filter.sort === "oldest" ? "asc" : "desc" },
        skip,
        take,
        include: recipientInclude,
      }),
      db.notificationRecipient.count({ where }),
    ]);

    return { items: rows.map(toItem), meta: buildPaginationMeta(total, page, pageSize) };
  },

  /** Compact list for the bell dropdown (non-archived, newest first). */
  async recentForUser(userId: string, take = 8): Promise<NotificationListItem[]> {
    const rows = await db.notificationRecipient.findMany({
      where: { userId, deletedAt: null, archivedAt: null, notification: { deletedAt: null } },
      orderBy: { createdAt: "desc" },
      take,
      include: recipientInclude,
    });
    return rows.map(toItem);
  },

  unreadCount(userId: string): Promise<number> {
    return db.notificationRecipient.count({
      where: { userId, readAt: null, archivedAt: null, deletedAt: null, notification: { deletedAt: null } },
    });
  },

  setRead(id: string, userId: string, read: boolean) {
    return db.notificationRecipient.updateMany({
      where: { id, userId },
      data: { readAt: read ? new Date() : null },
    });
  },

  markAllRead(userId: string) {
    return db.notificationRecipient.updateMany({
      where: { userId, readAt: null, archivedAt: null, deletedAt: null },
      data: { readAt: new Date() },
    });
  },

  setArchived(id: string, userId: string, archived: boolean) {
    return db.notificationRecipient.updateMany({
      where: { id, userId },
      data: { archivedAt: archived ? new Date() : null, ...(archived ? { readAt: new Date() } : {}) },
    });
  },

  softDelete(id: string, userId: string) {
    return db.notificationRecipient.updateMany({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  },
};
