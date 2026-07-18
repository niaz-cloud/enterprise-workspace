import type { Prisma } from "@/generated/prisma/client";

export const ACTIVITY_ENTITY = {
  LEAD: "Lead",
} as const;

export const ACTIVITY_ACTION = {
  LEAD_CREATED: "lead.created",
  LEAD_STATUS_CHANGED: "lead.status_changed",
  LEAD_ASSIGNED: "lead.assigned",
  LEAD_NOTE_ADDED: "lead.note_added",
  LEAD_ARCHIVED: "lead.archived",
  LEAD_RESTORED: "lead.restored",
  LEAD_DELETED: "lead.deleted",
} as const;

export type ActivityInput = {
  entity: string;
  entityId: string;
  action: string;
  userId?: string | null;
  metadata?: Prisma.InputJsonValue;
};

/**
 * Writes an audit entry. Accepts either the base client or a transaction
 * client so it can participate in the same transaction as the mutation it
 * records.
 */
export async function logActivity(
  client: Prisma.TransactionClient,
  input: ActivityInput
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
