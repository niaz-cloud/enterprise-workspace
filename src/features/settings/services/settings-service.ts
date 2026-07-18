import type { CompanySetting, Prisma } from "@/generated/prisma/client";
import { settingsRepository } from "@/features/settings/repository/settings-repository";
import { defaultCreateInput, defaultSettingsView } from "@/features/settings/lib/defaults";
import { logSettingsActivity, OFFICE_ENTITY } from "@/features/settings/lib/activity";
import { sendTestEmail } from "@/features/settings/emails";
import type { OfficeInput } from "@/features/settings/validation/schemas";

/**
 * In-memory singleton cache. Settings change rarely, so we serve them from a
 * short-lived process cache and invalidate on write — avoiding a DB round-trip
 * on every settings read (Part 14: cached retrieval / singleton config).
 */
let cache: { data: CompanySetting; at: number } | null = null;
const TTL_MS = 30_000;

function invalidate() {
  cache = null;
}

export const settingsService = {
  async get(): Promise<CompanySetting> {
    const now = Date.now();
    if (cache && now - cache.at < TTL_MS) return cache.data;
    const row = await settingsRepository.getRaw();
    const data = row ?? defaultSettingsView();
    cache = { data, at: now };
    return data;
  },

  clearCache() {
    invalidate();
  },

  /** Applies a validated group of fields to the singleton. */
  async update(data: Prisma.CompanySettingUpdateInput, userId: string) {
    await settingsRepository.ensureExists(defaultCreateInput());
    await settingsRepository.update(data);
    invalidate();
    await logSettingsActivity(userId, "settings.updated");
  },

  /* ---------------------------- Office CRUD ---------------------------- */

  listOffices() {
    return settingsRepository.listOffices();
  },
  getOffice(id: string) {
    return settingsRepository.getOffice(id);
  },

  async createOffice(input: OfficeInput, userId: string) {
    if (input.isPrimary) await settingsRepository.clearPrimary();
    const office = await settingsRepository.createOffice(input);
    await logSettingsActivity(userId, "office.created", {
      entity: OFFICE_ENTITY,
      entityId: office.id,
      metadata: { city: input.city },
    });
    return office;
  },

  async updateOffice(id: string, input: OfficeInput, userId: string) {
    if (input.isPrimary) await settingsRepository.clearPrimary(id);
    await settingsRepository.updateOffice(id, input);
    await logSettingsActivity(userId, "office.updated", { entity: OFFICE_ENTITY, entityId: id });
  },

  async deleteOffice(id: string, userId: string) {
    await settingsRepository.deleteOffice(id);
    await logSettingsActivity(userId, "office.deleted", { entity: OFFICE_ENTITY, entityId: id });
  },

  /* ------------------------------ Email -------------------------------- */

  async testEmail(to: string) {
    const settings = await this.get();
    return sendTestEmail(to, settings.emailSenderName ?? settings.companyName);
  },
};
