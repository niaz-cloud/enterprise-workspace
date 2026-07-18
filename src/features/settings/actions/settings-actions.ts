"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import type { Prisma } from "@/generated/prisma/client";
import { settingsService } from "@/features/settings/services/settings-service";
import { requireSettings, requireAdmin } from "@/features/settings/lib/guard";
import {
  generalSchema,
  socialSchema,
  brandingSchema,
  profileSchema,
  seoSchema,
  emailSchema,
  securitySchema,
  localizationSchema,
  systemSchema,
  integrationsSchema,
  officeSchema,
  testEmailSchema,
} from "@/features/settings/validation/schemas";

export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

function fail(error: unknown, fallback: string): ActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

function revalidateSettings() {
  revalidatePath("/admin/settings", "layout");
}

/* --------------------- Grouped settings updates ---------------------- */

async function saveGroup(
  data: Prisma.CompanySettingUpdateInput,
  userId: string,
  affectsPublic = false
): Promise<ActionResult> {
  await settingsService.update(data, userId);
  revalidateSettings();
  if (affectsPublic) revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved" };
}

export async function updateGeneralAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = generalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save general settings.");
  }
}

export async function updateSocialAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = socialSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save social links.");
  }
}

export async function updateBrandingAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = brandingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid branding assets." };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save branding.");
  }
}

export async function updateCompanyProfileAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  const p = parsed.data;
  try {
    return await saveGroup(
      {
        about: p.about,
        mission: p.mission,
        vision: p.vision,
        coreValues: p.coreValues,
        companyStats: p.companyStats as Prisma.InputJsonValue,
      },
      guard.user.id,
      true
    );
  } catch (e) {
    return fail(e, "Failed to save company profile.");
  }
}

export async function updateSeoAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = seoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save SEO settings.");
  }
}

export async function updateEmailAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id);
  } catch (e) {
    return fail(e, "Failed to save email settings.");
  }
}

export async function updateLocalizationAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = localizationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id);
  } catch (e) {
    return fail(e, "Failed to save localization.");
  }
}

export async function updateSecurityAction(input: unknown): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = securitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id);
  } catch (e) {
    return fail(e, "Failed to save security settings.");
  }
}

export async function updateSystemAction(input: unknown): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = systemSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid system settings." };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save system settings.");
  }
}

export async function updateIntegrationsAction(input: unknown): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  const parsed = integrationsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    return await saveGroup(parsed.data, guard.user.id, true);
  } catch (e) {
    return fail(e, "Failed to save integrations.");
  }
}

/* ---------------------------- Office CRUD ---------------------------- */

export async function createOfficeAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = officeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await settingsService.createOffice(parsed.data, guard.user.id);
    revalidateSettings();
    revalidatePath("/contact");
    return { ok: true, message: "Office added" };
  } catch (e) {
    return fail(e, "Failed to add office.");
  }
}

export async function updateOfficeAction(id: string, input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = officeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    await settingsService.updateOffice(id, parsed.data, guard.user.id);
    revalidateSettings();
    revalidatePath("/contact");
    return { ok: true, message: "Office updated" };
  } catch (e) {
    return fail(e, "Failed to update office.");
  }
}

export async function deleteOfficeAction(id: string): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  try {
    await settingsService.deleteOffice(id, guard.user.id);
    revalidateSettings();
    revalidatePath("/contact");
    return { ok: true, message: "Office deleted" };
  } catch (e) {
    return fail(e, "Failed to delete office.");
  }
}

/* ------------------------------ System ------------------------------- */

export async function testEmailAction(input: unknown): Promise<ActionResult> {
  const guard = await requireSettings();
  if (!guard.ok) return guard;
  const parsed = testEmailSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Enter a valid email address." };
  try {
    const result = await settingsService.testEmail(parsed.data.to);
    if (result.skipped) return { ok: false, error: "Email is not configured (set RESEND_API_KEY)." };
    if (!result.ok) return { ok: false, error: "Failed to send test email." };
    return { ok: true, message: `Test email sent to ${parsed.data.to}` };
  } catch (e) {
    return fail(e, "Failed to send test email.");
  }
}

export async function clearSettingsCacheAction(): Promise<ActionResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return guard;
  settingsService.clearCache();
  revalidatePath("/", "layout");
  revalidateSettings();
  return { ok: true, message: "Cache cleared" };
}
