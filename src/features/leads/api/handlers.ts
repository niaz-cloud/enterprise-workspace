import type { NextRequest } from "next/server";

import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { leadService } from "@/features/leads/services/lead-service";
import {
  leadFilterSchema,
  updateStatusSchema,
  assignLeadSchema,
  addNoteSchema,
} from "@/features/leads/validation/lead-schemas";
import {
  processPublicLead,
  clientIpFromHeaders,
} from "@/features/leads/services/public-submission";

async function requireManager() {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_LEADS);
  if (!user) throw ApiError.unauthorized();
  if (!authorized) throw ApiError.forbidden();
  return user;
}

async function readJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const listLeadsHandler = withApiHandler(async (req: NextRequest) => {
  await requireManager();
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = leadFilterSchema.parse(params);
  const result = await leadService.list(filter);
  return apiSuccess(result);
});

export const createLeadHandler = withApiHandler(async (req: NextRequest) => {
  const ip = clientIpFromHeaders(req.headers);
  const body = await readJson(req);
  const result = await processPublicLead(body, ip);

  if (result.ok) {
    return apiSuccess({ received: true, deduped: result.deduped }, { status: 201 });
  }
  throw new ApiError(result.status, result.error, "SUBMISSION_ERROR", result.fieldErrors);
});

export const getLeadHandler = withApiHandler(
  async (_req: NextRequest, id: string) => {
    await requireManager();
    const detail = await leadService.getDetail(id);
    if (!detail) throw ApiError.notFound("Lead not found");
    return apiSuccess(detail);
  }
);

export const patchLeadHandler = withApiHandler(
  async (req: NextRequest, id: string) => {
    const user = await requireManager();
    const body = await readJson(req);

    if (body.status !== undefined) {
      const { status } = updateStatusSchema.parse(body);
      await leadService.updateStatus(id, status, user.id);
    } else if (body.assignedUserId !== undefined) {
      const { assignedUserId } = assignLeadSchema.parse(body);
      await leadService.assign(id, assignedUserId, user.id);
    } else if (body.archived !== undefined) {
      await leadService.setArchived(id, Boolean(body.archived), user.id);
    } else {
      throw ApiError.badRequest("Provide status, assignedUserId, or archived.");
    }

    return apiSuccess({ id });
  }
);

export const deleteLeadHandler = withApiHandler(
  async (_req: NextRequest, id: string) => {
    const user = await requireManager();
    await leadService.delete(id, user.id);
    return apiSuccess({ id, deleted: true });
  }
);

export const updateStatusHandler = withApiHandler(
  async (req: NextRequest, id: string) => {
    const user = await requireManager();
    const body = await readJson(req);
    const { status } = updateStatusSchema.parse(body);
    await leadService.updateStatus(id, status, user.id);
    return apiSuccess({ id, status });
  }
);

export const addNoteHandler = withApiHandler(
  async (req: NextRequest, id: string) => {
    const user = await requireManager();
    const body = await readJson(req);
    const { note } = addNoteSchema.parse(body);
    const created = await leadService.addNote(id, note, user.id);
    return apiSuccess(created, { status: 201 });
  }
);
