import type { NextRequest } from "next/server";

import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { jobService } from "@/features/careers/services/job-service";
import { applicationService } from "@/features/careers/services/application-service";
import { jobInputSchema, jobFilterSchema } from "@/features/careers/validation/job-schemas";
import {
  applicationFilterSchema,
  updateApplicationStatusSchema,
  addCandidateNoteSchema,
} from "@/features/careers/validation/application-schemas";
import {
  processPublicApplication,
  clientIpFromHeaders,
} from "@/features/careers/services/public-application";
import type { ResumeUpload } from "@/features/careers/services/application-service";

async function requireManager() {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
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

/* ------------------------------- Jobs ------------------------------- */

export const listJobsHandler = withApiHandler(async (req: NextRequest) => {
  await requireManager();
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = jobFilterSchema.parse(params);
  const result = await jobService.listJobs(filter);
  return apiSuccess(result);
});

export const createJobHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requireManager();
  const body = await readJson(req);
  const input = jobInputSchema.parse(body);
  const job = await jobService.createJob(input, user.id);
  return apiSuccess(job, { status: 201 });
});

export const getJobHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requireManager();
  const job = await jobService.getJob(id);
  if (!job) throw ApiError.notFound("Job not found");
  return apiSuccess(job);
});

export const patchJobHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requireManager();
  const body = await readJson(req);

  if (typeof body.action === "string") {
    switch (body.action) {
      case "publish":
        await jobService.setPublished(id, true, user.id);
        break;
      case "unpublish":
        await jobService.setPublished(id, false, user.id);
        break;
      case "close":
        await jobService.setClosed(id, true, user.id);
        break;
      case "reopen":
        await jobService.setClosed(id, false, user.id);
        break;
      case "archive":
        await jobService.setArchived(id, true, user.id);
        break;
      case "restore":
        await jobService.setArchived(id, false, user.id);
        break;
      default:
        throw ApiError.badRequest("Unknown action.");
    }
    return apiSuccess({ id, action: body.action });
  }

  const input = jobInputSchema.parse(body);
  await jobService.updateJob(id, input, user.id);
  return apiSuccess({ id });
});

export const deleteJobHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requireManager();
  await jobService.deleteJob(id, user.id);
  return apiSuccess({ id, deleted: true });
});

/* --------------------------- Applications --------------------------- */

export const createApplicationHandler = withApiHandler(async (req: NextRequest) => {
  const ip = clientIpFromHeaders(req.headers);
  const form = await req.formData();

  let resume: ResumeUpload | null = null;
  const file = form.get("resume");
  if (file instanceof File && file.size > 0) {
    const buffer = Buffer.from(await file.arrayBuffer());
    resume = { buffer, filename: file.name, mimeType: file.type, size: file.size };
  }

  const str = (k: string) => String(form.get(k) ?? "");
  const input = {
    jobId: str("jobId"),
    firstName: str("firstName"),
    lastName: str("lastName"),
    email: str("email"),
    phone: str("phone"),
    country: str("country"),
    coverLetter: str("coverLetter"),
    portfolio: str("portfolio"),
    github: str("github"),
    linkedin: str("linkedin"),
    expectedSalary: str("expectedSalary"),
    noticePeriod: str("noticePeriod"),
    yearsOfExperience: str("yearsOfExperience"),
    education: str("education"),
    consent: form.get("consent") === "true" || form.get("consent") === "on",
    website: str("website"),
  };

  const result = await processPublicApplication(input, resume, ip);
  if (result.ok) {
    return apiSuccess({ received: true, deduped: result.deduped }, { status: 201 });
  }
  throw new ApiError(result.status, result.error, "SUBMISSION_ERROR", result.fieldErrors);
});

export const listApplicationsHandler = withApiHandler(async (req: NextRequest) => {
  await requireManager();
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = applicationFilterSchema.parse(params);
  const result = await applicationService.list(filter);
  return apiSuccess(result);
});

export const getApplicationHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requireManager();
  const detail = await applicationService.getDetail(id);
  if (!detail) throw ApiError.notFound("Application not found");
  return apiSuccess(detail);
});

export const patchApplicationHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requireManager();
  const body = await readJson(req);

  if (body.status !== undefined) {
    const { status } = updateApplicationStatusSchema.parse(body);
    await applicationService.updateStatus(id, status as never, user.id);
  } else if (body.archived !== undefined) {
    await applicationService.setArchived(id, Boolean(body.archived), user.id);
  } else {
    throw ApiError.badRequest("Provide status or archived.");
  }
  return apiSuccess({ id });
});

export const updateApplicationStatusHandler = withApiHandler(
  async (req: NextRequest, id: string) => {
    const user = await requireManager();
    const body = await readJson(req);
    const { status } = updateApplicationStatusSchema.parse(body);
    await applicationService.updateStatus(id, status as never, user.id);
    return apiSuccess({ id, status });
  }
);

export const addApplicationNoteHandler = withApiHandler(
  async (req: NextRequest, id: string) => {
    const user = await requireManager();
    const body = await readJson(req);
    const { note } = addCandidateNoteSchema.parse(body);
    const created = await applicationService.addNote(id, note, user.id);
    return apiSuccess(created, { status: 201 });
  }
);
