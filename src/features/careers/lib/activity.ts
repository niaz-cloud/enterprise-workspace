import type { Prisma } from "@/generated/prisma/client";

export const CAREER_ENTITY = {
  JOB: "Job",
  APPLICATION: "Application",
} as const;

export const CAREER_ACTION = {
  JOB_CREATED: "job.created",
  JOB_UPDATED: "job.updated",
  JOB_PUBLISHED: "job.published",
  JOB_UNPUBLISHED: "job.unpublished",
  JOB_CLOSED: "job.closed",
  JOB_REOPENED: "job.reopened",
  JOB_DUPLICATED: "job.duplicated",
  JOB_ARCHIVED: "job.archived",
  JOB_RESTORED: "job.restored",
  JOB_DELETED: "job.deleted",
  APPLICATION_CREATED: "application.created",
  APPLICATION_STATUS_CHANGED: "application.status_changed",
  APPLICATION_NOTE_ADDED: "application.note_added",
  APPLICATION_ARCHIVED: "application.archived",
  APPLICATION_RESTORED: "application.restored",
  APPLICATION_DELETED: "application.deleted",
  INTERVIEW_SCHEDULED: "interview.scheduled",
} as const;

export async function logActivity(
  client: Prisma.TransactionClient,
  input: {
    entity: string;
    entityId: string;
    action: string;
    userId?: string | null;
    metadata?: Prisma.InputJsonValue;
  }
) {
  await client.activityLog.create({
    data: {
      entity: input.entity,
      entityId: input.entityId,
      action: input.action,
      userId: input.userId ?? null,
      metadata: input.metadata,
    },
  });
}
