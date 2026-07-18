import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { resolvePagination, buildPaginationMeta, type Paginated } from "@/lib/pagination";
import type { ProjectListItem, ProjectDetail } from "@/features/projects/types";
import type { ProjectFilterInput } from "@/features/projects/validation/schemas";

export const projectRepository = {
  async list(filter: ProjectFilterInput): Promise<Paginated<ProjectListItem>> {
    const where: Prisma.ProjectWhereInput = { isArchived: filter.archived === "true" };
    if (filter.status) where.status = filter.status;
    if (filter.priority) where.priority = filter.priority;
    if (filter.clientId) where.clientId = filter.clientId;
    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: "insensitive" } },
        { client: { companyName: { contains: filter.search, mode: "insensitive" } } },
      ];
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 10, maxPageSize: 50 }
    );

    const [rows, total] = await Promise.all([
      db.project.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take,
        select: {
          id: true,
          name: true,
          status: true,
          priority: true,
          progress: true,
          endDate: true,
          isArchived: true,
          client: { select: { companyName: true } },
          manager: { select: { id: true, name: true } },
          _count: { select: { tasks: true, members: true } },
        },
      }),
      db.project.count({ where }),
    ]);

    const items: ProjectListItem[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      clientName: r.client.companyName,
      status: r.status,
      priority: r.priority,
      progress: r.progress,
      manager: r.manager ? { id: r.manager.id, name: r.manager.name } : null,
      endDate: r.endDate,
      taskCount: r._count.tasks,
      memberCount: r._count.members,
      isArchived: r.isArchived,
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findRaw(id: string) {
    return db.project.findUnique({ where: { id } });
  },

  async findDetail(id: string): Promise<ProjectDetail | null> {
    const p = await db.project.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, companyName: true, logoUrl: true } },
        manager: { select: { id: true, name: true } },
        members: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: "asc" } },
        milestones: { orderBy: [{ displayOrder: "asc" }, { dueDate: "asc" }] },
        sprints: { orderBy: { createdAt: "desc" }, include: { _count: { select: { tasks: true } } } },
      },
    });
    if (!p) return null;

    const now = new Date();
    const [total, done, overdue, byAssignee] = await Promise.all([
      db.task.count({ where: { projectId: id } }),
      db.task.count({ where: { projectId: id, status: "DONE" } }),
      db.task.count({ where: { projectId: id, status: { not: "DONE" }, dueDate: { lt: now } } }),
      db.task.groupBy({
        by: ["assigneeId"],
        where: { projectId: id, status: { not: "DONE" }, assigneeId: { not: null } },
        _count: { _all: true },
      }),
    ]);
    const openByUser = new Map(byAssignee.map((r) => [r.assigneeId as string, r._count._all]));

    const { client, manager, members, milestones, sprints, ...scalars } = p;
    return {
      ...scalars,
      client,
      manager: manager ? { id: manager.id, name: manager.name } : null,
      members: members.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.user.name,
        role: m.role,
        openTasks: openByUser.get(m.userId) ?? 0,
      })),
      milestones,
      sprints: sprints.map((s) => {
        const { _count, ...rest } = s;
        return { ...rest, taskCount: _count.tasks };
      }),
      counts: { total, done, open: total - done, overdue },
    };
  },

  create(data: Prisma.ProjectCreateInput) {
    return db.project.create({ data });
  },
  update(id: string, data: Prisma.ProjectUpdateInput) {
    return db.project.update({ where: { id }, data });
  },
  setArchived(id: string, archived: boolean) {
    return db.project.update({ where: { id }, data: { isArchived: archived } });
  },

  /** Manager + member user ids for a project (notification fan-out). */
  async memberUserIds(id: string): Promise<string[]> {
    const p = await db.project.findUnique({
      where: { id },
      select: { managerId: true, members: { select: { userId: true } } },
    });
    if (!p) return [];
    const ids = new Set(p.members.map((m) => m.userId));
    if (p.managerId) ids.add(p.managerId);
    return [...ids];
  },

  listForClient(clientId: string) {
    return db.project.findMany({
      where: { clientId, isArchived: false },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, status: true, progress: true, endDate: true, priority: true },
    });
  },

  /* ------------------------------ Members ------------------------------ */
  addMember(data: Prisma.ProjectMemberCreateInput) {
    return db.projectMember.create({ data });
  },
  removeMember(id: string) {
    return db.projectMember.delete({ where: { id } });
  },

  /** Internal (non-client) users, for manager/assignee/member pickers. */
  listAssignableUsers() {
    return db.user.findMany({
      where: { isActive: true, role: { not: "CLIENT" } },
      select: { id: true, name: true, role: true },
      orderBy: { name: "asc" },
    });
  },

  /* ------------------------------ Sprints ------------------------------ */
  findSprint(id: string) {
    return db.sprint.findUnique({ where: { id } });
  },
  createSprint(data: Prisma.SprintCreateInput) {
    return db.sprint.create({ data });
  },
  updateSprint(id: string, data: Prisma.SprintUpdateInput) {
    return db.sprint.update({ where: { id }, data });
  },

  /* ----------------------------- Milestones ---------------------------- */
  createMilestone(data: Prisma.MilestoneCreateInput) {
    return db.milestone.create({ data });
  },
  updateMilestone(id: string, data: Prisma.MilestoneUpdateInput) {
    return db.milestone.update({ where: { id }, data });
  },
  deleteMilestone(id: string) {
    return db.milestone.delete({ where: { id } });
  },
  listMilestones(projectId: string) {
    return db.milestone.findMany({ where: { projectId }, orderBy: [{ displayOrder: "asc" }, { dueDate: "asc" }] });
  },
};
