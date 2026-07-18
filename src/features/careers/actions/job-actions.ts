"use server";

import { revalidatePath } from "next/cache";

import { ApiError } from "@/lib/api-error";
import { checkPermission, type SessionUser } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { jobService } from "@/features/careers/services/job-service";
import { jobInputSchema } from "@/features/careers/validation/job-schemas";

export type JobActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

type Guard = { ok: true; user: SessionUser } | { ok: false; error: string };

async function requireCareerManager(): Promise<Guard> {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!user) return { ok: false, error: "You must be signed in." };
  if (!authorized) return { ok: false, error: "You don't have permission to manage careers." };
  return { ok: true, user };
}

function revalidateJobs(id?: string) {
  revalidatePath("/admin/jobs");
  if (id) revalidatePath(`/admin/jobs/${id}`);
  revalidatePath("/admin");
  revalidatePath("/careers");
}

function toError(error: unknown, fallback: string): JobActionResult {
  return { ok: false, error: error instanceof ApiError ? error.message : fallback };
}

export async function createJobAction(input: unknown): Promise<JobActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;

  const parsed = jobInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const job = await jobService.createJob(parsed.data, guard.user.id);
    revalidateJobs(job.id);
    return { ok: true, id: job.id };
  } catch (error) {
    return toError(error, "Failed to create job.");
  }
}

export async function updateJobAction(id: string, input: unknown): Promise<JobActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;

  const parsed = jobInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await jobService.updateJob(id, parsed.data, guard.user.id);
    revalidateJobs(id);
    return { ok: true, id };
  } catch (error) {
    return toError(error, "Failed to update job.");
  }
}

async function lifecycle(
  id: string,
  fn: (userId: string) => Promise<unknown>,
  fallback: string
): Promise<JobActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    await fn(guard.user.id);
    revalidateJobs(id);
    return { ok: true, id };
  } catch (error) {
    return toError(error, fallback);
  }
}

export async function publishJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setPublished(id, true, uid), "Failed to publish job.");
}
export async function unpublishJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setPublished(id, false, uid), "Failed to unpublish job.");
}
export async function closeJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setClosed(id, true, uid), "Failed to close job.");
}
export async function reopenJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setClosed(id, false, uid), "Failed to reopen job.");
}
export async function archiveJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setArchived(id, true, uid), "Failed to archive job.");
}
export async function restoreJobAction(id: string) {
  return lifecycle(id, (uid) => jobService.setArchived(id, false, uid), "Failed to restore job.");
}

export async function duplicateJobAction(id: string): Promise<JobActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    const job = await jobService.duplicate(id, guard.user.id);
    revalidateJobs(job.id);
    return { ok: true, id: job.id };
  } catch (error) {
    return toError(error, "Failed to duplicate job.");
  }
}

export async function deleteJobAction(id: string): Promise<JobActionResult> {
  const guard = await requireCareerManager();
  if (!guard.ok) return guard;
  try {
    await jobService.deleteJob(id, guard.user.id);
    revalidatePath("/admin/jobs");
    revalidatePath("/admin");
    revalidatePath("/careers");
    return { ok: true };
  } catch (error) {
    return toError(error, "Failed to delete job.");
  }
}
