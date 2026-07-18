import type { CompanySetting, OfficeLocation } from "@/generated/prisma/client";

/** The full platform-settings singleton (all configuration groups). */
export type SettingsView = CompanySetting;

export type OfficeView = OfficeLocation;

/** A single company statistic (stored in companyStats JSON). */
export type CompanyStat = { label: string; value: string };

/** Read-only status of a secret integration configured via env. */
export type IntegrationStatus = { key: string; label: string; configured: boolean };
