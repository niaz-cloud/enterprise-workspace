import type { NextRequest } from "next/server";

import { ApiError } from "@/lib/api-error";
import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { clientIpFromHeaders } from "@/features/leads/services/public-submission";
import { newsletterService } from "@/features/newsletter/services/newsletter-service";
import { newsletterFilterSchema, newsletterStatusSchema } from "@/features/newsletter/validation/schemas";

async function requireManager() {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_NEWSLETTER);
  if (!user) throw ApiError.unauthorized();
  if (!authorized) throw ApiError.forbidden();
}

async function json(req: NextRequest): Promise<unknown> {
  try { return await req.json(); } catch { return {}; }
}

export const newsletterCollectionHandler = withApiHandler(async (req: NextRequest) => {
  if (req.method === "GET") {
    await requireManager();
    return apiSuccess(await newsletterService.list(newsletterFilterSchema.parse(Object.fromEntries(req.nextUrl.searchParams))));
  }
  const result = await newsletterService.subscribe(await json(req), clientIpFromHeaders(req.headers));
  if (!result.ok) throw new ApiError(result.status, result.error, "SUBSCRIPTION_ERROR", "fieldErrors" in result ? result.fieldErrors : undefined);
  return apiSuccess({ subscribed: true, alreadySubscribed: result.alreadySubscribed }, { status: result.alreadySubscribed ? 200 : 201 });
});

export const patchNewsletterHandler = withApiHandler(async (req: NextRequest, id: string) => {
  await requireManager();
  const { status } = newsletterStatusSchema.parse(await json(req));
  return apiSuccess(await newsletterService.setStatus(id, status));
});

export const deleteNewsletterHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requireManager();
  await newsletterService.delete(id);
  return apiSuccess({ id, deleted: true });
});
