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

    let row: CompanySetting | null = null;
    try {
      row = await settingsRepository.getRaw();
    } catch (error) {
      // Every public page reads this (via MaintenanceGate and the footer), so an
      // unreachable database would otherwise take the whole marketing site down
      // — and would make `next build` require a live Postgres, which breaks
      // hermetic container builds. Serve the compiled defaults instead.
      //
      // Note this fails OPEN: maintenanceMode defaults to false, so an outage
      // shows the site rather than the maintenance screen. That is the right
      // trade-off for a courtesy flag, but it is not an access control.
      //
      // Deliberately not cached — the next read retries instead of pinning
      // defaults for the whole TTL after the database recovers.
      console.error("[settings] Database read failed; serving defaults:", error);
      return defaultSettingsView();
    }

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
