"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { clientIpFromHeaders } from "@/features/leads/services/public-submission";
import { newsletterService } from "@/features/newsletter/services/newsletter-service";

export type NewsletterActionState = { ok: boolean; error?: string; fieldErrors?: Record<string, string[] | undefined> };

export async function subscribeNewsletterAction(email: string): Promise<NewsletterActionState> {
  const hdrs = await headers();
  const result = await newsletterService.subscribe({ email, source: "Website blog" }, clientIpFromHeaders(hdrs));
  return result.ok ? { ok: true } : { ok: false, error: result.error, fieldErrors: result.fieldErrors };
}

async function requireManager() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_NEWSLETTER);
  if (!authorized) throw new Error("Forbidden");
}

export async function setNewsletterStatusAction(id: string, status: "ACTIVE" | "UNSUBSCRIBED") {
  await requireManager();
  await newsletterService.setStatus(id, status);
  revalidatePath("/admin/newsletter");
}

export async function deleteNewsletterSubscriberAction(id: string) {
  await requireManager();
  await newsletterService.delete(id);
  revalidatePath("/admin/newsletter");
}
