import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const salesActivityRepository = {
  /* ------------------------------ Activities --------------------------- */
  createActivity(data: Prisma.SalesActivityCreateInput) {
    return db.salesActivity.create({ data });
  },
  updateActivity(id: string, data: Prisma.SalesActivityUpdateInput) {
    return db.salesActivity.update({ where: { id }, data });
  },
  deleteActivity(id: string) {
    return db.salesActivity.delete({ where: { id } });
  },
  findActivity(id: string) {
    return db.salesActivity.findUnique({ where: { id } });
  },
  listActivities(opportunityId?: string) {
    return db.salesActivity.findMany({
      where: opportunityId ? { opportunityId } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },
  /** Open activities that are due within `days` (reminder surface). */
  upcomingActivities(days = 7) {
    const now = new Date();
    const until = new Date(now.getTime() + days * 86_400_000);
    return db.salesActivity.findMany({
      where: { completed: false, dueDate: { gte: now, lte: until } },
      orderBy: { dueDate: "asc" },
      take: 20,
    });
  },

  /* ------------------------------- Meetings ---------------------------- */
  createMeeting(data: Prisma.MeetingCreateInput) {
    return db.meeting.create({ data });
  },
  updateMeeting(id: string, data: Prisma.MeetingUpdateInput) {
    return db.meeting.update({ where: { id }, data });
  },
  deleteMeeting(id: string) {
    return db.meeting.delete({ where: { id } });
  },
  listMeetings(opportunityId?: string) {
    return db.meeting.findMany({
      where: opportunityId ? { opportunityId } : {},
      orderBy: { scheduledAt: "desc" },
      take: 100,
    });
  },
  upcomingMeetings(days = 7) {
    const now = new Date();
    const until = new Date(now.getTime() + days * 86_400_000);
    return db.meeting.findMany({
      where: { scheduledAt: { gte: now, lte: until } },
      orderBy: { scheduledAt: "asc" },
      take: 20,
    });
  },
};
