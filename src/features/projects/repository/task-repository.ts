import { db } from "@/lib/db";
import type { Prisma, TaskStatus } from "@/generated/prisma/client";
import { asChecklist } from "@/features/projects/lib/checklist";
import type { TaskCard, TaskDetail, TimeEntryView } from "@/features/projects/types";
import type { TaskFilterInput } from "@/features/projects/validation/schemas";

function checklistCounts(json: Prisma.JsonValue | null | undefined) {
  const items = asChecklist(json);
  return { total: items.length, done: items.filter((i) => i.done).length };
}

const cardSelect = {
  id: true,
  title: true,
  status: true,
  priority: true,
  storyPoints: true,
  dueDate: true,
  boardOrder: true,
  labels: true,
  checklist: true,
  assignee: { select: { id: true, name: true } },
  _count: { select: { comments: true } },
} satisfies Prisma.TaskSelect;

type CardRow = Prisma.TaskGetPayload<{ select: typeof cardSelect }>;

function toCard(r: CardRow): TaskCard {
  const c = checklistCounts(r.checklist);
  return {
    id: r.id,
    title: r.title,
    status: r.status,
    priority: r.priority,
    storyPoints: r.storyPoints,
    dueDate: r.dueDate,
    assignee: r.assignee ? { id: r.assignee.id, name: r.assignee.name } : null,
    labels: r.labels,
    boardOrder: r.boardOrder,
    commentCount: r._count.comments,
    checklistDone: c.done,
    checklistTotal: c.total,
  };
}

export const taskRepository = {
  async board(projectId: string, filter: TaskFilterInput = {}): Promise<TaskCard[]> {
    const where: Prisma.TaskWhereInput = { projectId };
    if (filter.status) where.status = filter.status;
    if (filter.priority) where.priority = filter.priority;
    if (filter.assigneeId) where.assigneeId = filter.assigneeId;
    if (filter.sprintId) where.sprintId = filter.sprintId;
    if (filter.search) where.title = { contains: filter.search, mode: "insensitive" };

    const rows = await db.task.findMany({
      where,
      orderBy: [{ boardOrder: "asc" }, { createdAt: "asc" }],
      select: cardSelect,
    });
    return rows.map(toCard);
  },

  findRaw(id: string) {
    return db.task.findUnique({ where: { id } });
  },

  async findDetail(id: string): Promise<TaskDetail | null> {
    const t = await db.task.findUnique({
      where: { id },
      include: {
        assignee: { select: { id: true, name: true } },
        reporter: { select: { id: true, name: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { name: true } } },
        },
      },
    });
    if (!t) return null;
    const { assignee, reporter, comments, ...scalars } = t;
    return {
      ...scalars,
      assignee: assignee ? { id: assignee.id, name: assignee.name } : null,
      reporter: reporter ? { id: reporter.id, name: reporter.name } : null,
      comments: comments.map((c) => ({ id: c.id, body: c.body, authorName: c.author?.name ?? null, createdAt: c.createdAt })),
      checklist: asChecklist(t.checklist),
    };
  },

  create(data: Prisma.TaskCreateInput) {
    return db.task.create({ data });
  },
  update(id: string, data: Prisma.TaskUpdateInput) {
    return db.task.update({ where: { id }, data });
  },
  delete(id: string) {
    return db.task.delete({ where: { id } });
  },
  move(id: string, status: TaskStatus, boardOrder: number) {
    return db.task.update({ where: { id }, data: { status, boardOrder } });
  },
  async maxBoardOrder(projectId: string, status: TaskStatus): Promise<number> {
    const res = await db.task.aggregate({ where: { projectId, status }, _max: { boardOrder: true } });
    return res._max.boardOrder ?? 0;
  },

  /* ----------------------------- Comments ------------------------------ */
  addComment(data: Prisma.TaskCommentCreateInput) {
    return db.taskComment.create({ data });
  },

  /* ----------------------------- Checklist ----------------------------- */
  updateChecklist(id: string, items: Prisma.InputJsonValue) {
    return db.task.update({ where: { id }, data: { checklist: items } });
  },

  /* ---------------------------- Time entries --------------------------- */
  addTimeEntry(data: Prisma.TimeEntryCreateInput) {
    return db.timeEntry.create({ data });
  },
  async listTimeEntries(projectId: string): Promise<TimeEntryView[]> {
    const rows = await db.timeEntry.findMany({
      where: { projectId },
      orderBy: { spentOn: "desc" },
      take: 100,
      include: { user: { select: { name: true } }, task: { select: { title: true } } },
    });
    return rows.map((r) => {
      const { user, task, ...rest } = r;
      return { ...rest, userName: user.name, taskTitle: task?.title ?? null };
    });
  },
  async timeSummary(projectId: string) {
    const [all, billable] = await Promise.all([
      db.timeEntry.aggregate({ where: { projectId }, _sum: { minutes: true } }),
      db.timeEntry.aggregate({ where: { projectId, billable: true }, _sum: { minutes: true } }),
    ]);
    return { totalMinutes: all._sum.minutes ?? 0, billableMinutes: billable._sum.minutes ?? 0 };
  },
};
