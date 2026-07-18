import { preferenceRepository } from "@/features/notifications/repository/preference-repository";
import { DEFAULT_PREFERENCES } from "@/features/notifications/lib/constants";
import type { NotificationPreferenceView } from "@/features/notifications/types";
import type { PreferencesInput } from "@/features/notifications/validation/schemas";

export const preferenceService = {
  /** Current preferences for a user, falling back to defaults when unset. */
  async get(userId: string): Promise<NotificationPreferenceView> {
    const row = await preferenceRepository.findByUser(userId);
    if (!row) return { ...DEFAULT_PREFERENCES };
    return {
      crm: row.crm,
      ats: row.ats,
      cms: row.cms,
      blog: row.blog,
      media: row.media,
      system: row.system,
      email: row.email,
      push: row.push,
    };
  },

  update(userId: string, input: PreferencesInput) {
    return preferenceRepository.upsert(userId, input);
  },
};
