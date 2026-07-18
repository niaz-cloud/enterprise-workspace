import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const SETTINGS_ENTITY = "CompanySetting";
export const OFFICE_ENTITY = "OfficeLocation";

/** Records a settings change to the shared ActivityLog (feeds the timeline). */
export async function logSettingsActivity(
  userId: string | null,
  action: string,
  options: { entity?: string; entityId?: string; metadata?: Prisma.InputJsonValue } = {}
) {
  await db.activityLog.create({
    data: {
      entity: options.entity ?? SETTINGS_ENTITY,
      entityId: options.entityId ?? "singleton",
      action,
      userId: userId ?? null,
      metadata: options.metadata,
    },
  });
}
