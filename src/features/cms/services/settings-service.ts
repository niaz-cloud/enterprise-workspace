import { db } from "@/lib/db";
import { settingsRepository } from "@/features/cms/repository/settings-repository";
import { logActivity, CMS_ENTITY, CMS_ACTION } from "@/features/cms/lib/activity";
import type { SettingsInput } from "@/features/cms/validation/schemas";

const clean = (v?: string) => (v && v.trim() ? v.trim() : null);

export const settingsService = {
  getSettings() {
    return settingsRepository.get();
  },

  listOffices(includeUnpublished = false) {
    return settingsRepository.listOffices(includeUnpublished);
  },

  async updateSettings(input: SettingsInput, userId: string) {
    await db.$transaction(async (tx) => {
      await settingsRepository.upsert(tx, {
        companyName: input.companyName,
        legalName: input.legalName,
        tagline: input.tagline,
        description: input.description,
        email: input.email,
        phone: input.phone,
        address: input.address,
        linkedin: clean(input.linkedin),
        twitter: clean(input.twitter),
        github: clean(input.github),
        facebook: clean(input.facebook),
        instagram: clean(input.instagram),
        behance: clean(input.behance),
        gaId: clean(input.gaId),
        gtmId: clean(input.gtmId),
        footerTagline: clean(input.footerTagline),
        copyright: clean(input.copyright),
      });
      await logActivity(tx, {
        entity: CMS_ENTITY.SETTINGS,
        entityId: "singleton",
        action: CMS_ACTION.SETTINGS_UPDATED,
        userId,
      });
    });
  },
};
