import { db } from "@/lib/db";
import { TASK_STATUS_LABEL, TASK_PRIORITY_LABEL } from "@/features/projects/lib/constants";
import type { NameValue } from "@/features/analytics/types";

const STATUS_ORDER = ["BACKLOG", "TODO", "IN_PROGRESS", "CODE_REVIEW", "QA", "DONE"] as const;
const PRIORITY_ORDER = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const pmAnalyticsRepository = {
  async dashboard() {
    const now = new Date();
    const in14 = new Date(now.getTime() + 14 * 86_400_000);

    const [
      totalProjects,
      activeProjects,
      completedProjects,
      atRisk,
      openTasks,
      overdueTasks,
      blockedTasks,
      statusRows,
      upcoming,
      byAssignee,
      recentProjects,
    ] = await Promise.all([
      db.project.count({ where: { isArchived: false } }),
      db.project.count({ where: { isArchived: false, status: "ACTIVE" } }),
      db.project.count({ where: { status: "COMPLETED" } }),
      db.project.count({ where: { isArchived: false, status: { in: ["PLANNING", "ACTIVE", "ON_HOLD"] }, endDate: { lt: now } } }),
      db.task.count({ where: { status: { not: "DONE" }, project: { isArchived: false } } }),
      db.task.count({ where: { status: { not: "DONE" }, dueDate: { lt: now }, project: { isArchived: false } } }),
      db.task.count({ where: { status: "CODE_REVIEW", project: { isArchived: false } } }),
      db.task.groupBy({ by: ["status"], where: { project: { isArchived: false } }, _count: { _all: true } }),
      db.project.findMany({
        where: { isArchived: false, status: { not: "COMPLETED" }, endDate: { gte: now, lte: in14 } },
        select: { id: true, name: true, endDate: true, client: { select: { companyName: true } } },
        orderBy: { endDate: "asc" },
        take: 6,
      }),
      db.task.groupBy({
        by: ["assigneeId"],
        where: { status: { not: "DONE" }, assigneeId: { not: null }, project: { isArchived: false } },
        _count: { _all: true },
        orderBy: { _count: { assigneeId: "desc" } },
        take: 6,
      }),
      db.project.findMany({
        where: { isArchived: false },
        orderBy: { updatedAt: "desc" },
        take: 6,
        select: { id: true, name: true, status: true, progress: true, priority: true, client: { select: { companyName: true } } },
      }),
    ]);

    const ids = byAssignee.map((r) => r.assigneeId as string);
    const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
    const nameMap = new Map(users.map((u) => [u.id, u.name]));
    const statusMap = new Map(statusRows.map((r) => [r.status, r._count._all]));

    return {
      kpis: { totalProjects, activeProjects, completedProjects, atRisk, openTasks, overdueTasks, blockedTasks },
      statusDistribution: STATUS_ORDER.map((s) => ({ name: TASK_STATUS_LABEL[s], value: statusMap.get(s) ?? 0 })) as NameValue[],
      upcoming: upcoming.map((p) => ({ id: p.id, name: p.name, client: p.client.companyName, endDate: p.endDate })),
      utilization: byAssignee.map((r) => ({ name: nameMap.get(r.assigneeId as string) ?? "—", value: r._count._all })) as NameValue[],
      recentProjects: recentProjects.map((p) => ({
        id: p.id,
        name: p.name,
        status: p.status,
        progress: p.progress,
        priority: p.priority,
        client: p.client.companyName,
      })),
    };
  },

  async projectAnalytics(projectId: string) {
    const [statusRows, priorityRows, points, time, project] = await Promise.all([
      db.task.groupBy({ by: ["status"], where: { projectId }, _count: { _all: true } }),
      db.task.groupBy({ by: ["priority"], where: { projectId }, _count: { _all: true } }),
      db.task.aggregate({ where: { projectId }, _sum: { storyPoints: true } }),
      Promise.all([
        db.timeEntry.aggregate({ where: { projectId }, _sum: { minutes: true } }),
        db.timeEntry.aggregate({ where: { projectId, billable: true }, _sum: { minutes: true } }),
      ]),
      db.project.findUnique({ where: { id: projectId }, select: { budget: true, progress: true, currency: true } }),
    ]);
    const donePoints = await db.task.aggregate({ where: { projectId, status: "DONE" }, _sum: { storyPoints: true } });

    const statusMap = new Map(statusRows.map((r) => [r.status, r._count._all]));
    const priorityMap = new Map(priorityRows.map((r) => [r.priority, r._count._all]));

    return {
      statusDistribution: STATUS_ORDER.map((s) => ({ name: TASK_STATUS_LABEL[s], value: statusMap.get(s) ?? 0 })) as NameValue[],
      priorityDistribution: PRIORITY_ORDER.map((p) => ({ name: TASK_PRIORITY_LABEL[p], value: priorityMap.get(p) ?? 0 })) as NameValue[],
      points: { total: points._sum.storyPoints ?? 0, done: donePoints._sum.storyPoints ?? 0 },
      time: { totalMinutes: time[0]._sum.minutes ?? 0, billableMinutes: time[1]._sum.minutes ?? 0 },
      budget: project?.budget ?? null,
      progress: project?.progress ?? 0,
      currency: project?.currency ?? "USD",
    };
  },
};
