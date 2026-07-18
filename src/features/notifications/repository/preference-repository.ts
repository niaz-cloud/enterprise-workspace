import { db } from "@/lib/db";
import type { NotificationPreferenceView } from "@/features/notifications/types";

export const preferenceRepository = {
  findByUser(userId: string) {
    return db.notificationPreference.findUnique({ where: { userId } });
  },

  /** Load preferences for many users at once (avoids N+1 in the emitter). */
  async mapForUsers(userIds: string[]): Promise<Map<string, NotificationPreferenceView>> {
    if (userIds.length === 0) return new Map();
    const rows = await db.notificationPreference.findMany({
      where: { userId: { in: userIds } },
    });
    const map = new Map<string, NotificationPreferenceView>();
    for (const r of rows) {
      map.set(r.userId, {
        crm: r.crm,
        ats: r.ats,
        cms: r.cms,
        blog: r.blog,
        media: r.media,
        system: r.system,
        email: r.email,
        push: r.push,
      });
    }
    return map;
  },

  upsert(userId: string, data: NotificationPreferenceView) {
    return db.notificationPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  },
};
