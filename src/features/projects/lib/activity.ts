import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const PM_ENTITY = {
  CLIENT: "Client",
  PROJECT: "Project",
  TASK: "Task",
  SPRINT: "Sprint",
  MILESTONE: "Milestone",
} as const;

type Client = Prisma.TransactionClient | typeof db;

/** Records a PM action to the shared ActivityLog (feeds the timeline). */
export function logPmActivity(
  client: Client,
  input: { entity: string; entityId: string; action: string; userId?: string | null; metadata?: Prisma.InputJsonValue }
) {
  return client.activityLog.create({
    data: {
      entity: input.entity,
      entityId: input.entityId,
      action: input.action,
      userId: input.userId ?? null,
      metadata: input.metadata,
    },
  });
}
