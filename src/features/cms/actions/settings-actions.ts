"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { PERMISSIONS } from "@/lib/permissions";
import { requireCms } from "@/features/cms/lib/guard";
import { settingsService } from "@/features/cms/services/settings-service";
import { settingsSchema } from "@/features/cms/validation/schemas";
import type { CmsActionResult } from "@/features/cms/actions/page-actions";

export async function updateSettingsAction(input: unknown): Promise<CmsActionResult> {
  const guard = await requireCms(
    PERMISSIONS.MANAGE_SETTINGS,
    "You don't have permission to manage settings."
  );
  if (!guard.ok) return guard;

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await settingsService.updateSettings(parsed.data, guard.user.id);
    revalidatePath("/admin/cms/settings");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof ApiError ? error.message : "Failed to save settings." };
  }
}
