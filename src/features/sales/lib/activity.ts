import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const SALES_ENTITY = {
  OPPORTUNITY: "Opportunity",
  PROPOSAL: "Proposal",
  CONTRACT: "Contract",
  ACTIVITY: "SalesActivity",
  MEETING: "Meeting",
} as const;

type Client = Prisma.TransactionClient | typeof db;

/** Records a sales action to the shared ActivityLog (feeds the timeline). */
export function logSalesActivity(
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
