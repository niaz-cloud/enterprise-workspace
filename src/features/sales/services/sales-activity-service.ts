import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { salesActivityRepository } from "@/features/sales/repository/sales-activity-repository";
import { logSalesActivity, SALES_ENTITY } from "@/features/sales/lib/activity";
import type { SalesActivityInput, MeetingInput } from "@/features/sales/validation/schemas";

export const salesActivityService = {
  /* ------------------------------ Activities --------------------------- */
  listActivities(opportunityId?: string) {
    return salesActivityRepository.listActivities(opportunityId);
  },
  upcomingActivities(days = 7) {
    return salesActivityRepository.upcomingActivities(days);
  },

  async createActivity(input: SalesActivityInput, userId: string) {
    const activity = await salesActivityRepository.createActivity({
      type: input.type,
      subject: input.subject,
      notes: input.notes,
      outcome: input.outcome,
      dueDate: input.dueDate,
      reminderAt: input.reminderAt,
      completed: input.completed,
      ownerId: input.ownerId,
      createdById: userId || null,
      ...(input.opportunityId ? { opportunity: { connect: { id: input.opportunityId } } } : {}),
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.ACTIVITY, entityId: activity.id, action: "activity.created", userId, metadata: { subject: input.subject } });
    return activity;
  },

  async updateActivity(id: string, input: SalesActivityInput, userId: string) {
    const existing = await salesActivityRepository.findActivity(id);
    if (!existing) throw ApiError.notFound("Activity not found");
    await salesActivityRepository.updateActivity(id, {
      type: input.type,
      subject: input.subject,
      notes: input.notes,
      outcome: input.outcome,
      dueDate: input.dueDate,
      reminderAt: input.reminderAt,
      completed: input.completed,
      ownerId: input.ownerId,
      opportunity: input.opportunityId ? { connect: { id: input.opportunityId } } : { disconnect: true },
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.ACTIVITY, entityId: id, action: "activity.updated", userId });
  },

  async toggleComplete(id: string, completed: boolean, userId: string) {
    const existing = await salesActivityRepository.findActivity(id);
    if (!existing) throw ApiError.notFound("Activity not found");
    await salesActivityRepository.updateActivity(id, { completed });
    await logSalesActivity(db, { entity: SALES_ENTITY.ACTIVITY, entityId: id, action: completed ? "activity.completed" : "activity.reopened", userId });
  },

  async deleteActivity(id: string, userId: string) {
    const existing = await salesActivityRepository.findActivity(id);
    if (!existing) throw ApiError.notFound("Activity not found");
    await salesActivityRepository.deleteActivity(id);
    await logSalesActivity(db, { entity: SALES_ENTITY.ACTIVITY, entityId: id, action: "activity.deleted", userId });
  },

  /* ------------------------------- Meetings ---------------------------- */
  listMeetings(opportunityId?: string) {
    return salesActivityRepository.listMeetings(opportunityId);
  },
  upcomingMeetings(days = 7) {
    return salesActivityRepository.upcomingMeetings(days);
  },

  async createMeeting(input: MeetingInput, userId: string) {
    const meeting = await salesActivityRepository.createMeeting({
      title: input.title,
      agenda: input.agenda,
      scheduledAt: input.scheduledAt,
      participants: input.participants,
      notes: input.notes,
      outcome: input.outcome,
      nextAction: input.nextAction,
      createdById: userId || null,
      ...(input.opportunityId ? { opportunity: { connect: { id: input.opportunityId } } } : {}),
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.MEETING, entityId: meeting.id, action: "meeting.created", userId, metadata: { title: input.title } });
    return meeting;
  },

  async updateMeeting(id: string, input: MeetingInput, userId: string) {
    await salesActivityRepository.updateMeeting(id, {
      title: input.title,
      agenda: input.agenda,
      scheduledAt: input.scheduledAt,
      participants: input.participants,
      notes: input.notes,
      outcome: input.outcome,
      nextAction: input.nextAction,
      opportunity: input.opportunityId ? { connect: { id: input.opportunityId } } : { disconnect: true },
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.MEETING, entityId: id, action: "meeting.updated", userId });
  },

  async deleteMeeting(id: string, userId: string) {
    await salesActivityRepository.deleteMeeting(id);
    await logSalesActivity(db, { entity: SALES_ENTITY.MEETING, entityId: id, action: "meeting.deleted", userId });
  },
};
