import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { logger } from "@/lib/logger";
import type { ApplicationStatus, Prisma } from "@/generated/prisma/client";
import { applicationRepository } from "@/features/careers/repository/application-repository";
import { saveFile, deleteFile } from "@/lib/storage";
import {
  logActivity,
  CAREER_ENTITY,
  CAREER_ACTION,
} from "@/features/careers/lib/activity";
import {
  RESUME_ALLOWED_MIME,
  RESUME_MAX_BYTES,
  APPLICATION_STATUS,
} from "@/features/careers/lib/constants";
import {
  sendApplicationConfirmation,
  sendOfferEmail,
  sendRejectionEmail,
  sendInterviewInvitation,
} from "@/features/careers/emails";
import { notificationTriggers } from "@/features/notifications/triggers";
import type {
  PublicApplicationInput,
  ScheduleInterviewInput,
  ApplicationFilterInput,
} from "@/features/careers/validation/application-schemas";
import type {
  ApplicationSubmissionMeta,
  CareerDashboardMetrics,
} from "@/features/careers/types";

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000;

export type ResumeUpload = {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  size: number;
};

export const applicationService = {
  async submitApplication(
    input: PublicApplicationInput,
    resume: ResumeUpload | null,
    meta: ApplicationSubmissionMeta
  ) {
    if (!resume) throw ApiError.badRequest("A resume is required.");
    if (!RESUME_ALLOWED_MIME.includes(resume.mimeType)) {
      throw ApiError.badRequest("Resume must be a PDF or Word document.");
    }
    if (resume.size > RESUME_MAX_BYTES) {
      throw ApiError.badRequest("Resume must be 5 MB or smaller.");
    }

    const job = await db.job.findFirst({
      where: { id: input.jobId, isPublished: true, isClosed: false, isArchived: false },
      select: { id: true, title: true },
    });
    if (!job) throw ApiError.badRequest("This position is no longer accepting applications.");

    const duplicate = await applicationRepository.findRecentDuplicate(
      job.id,
      input.email,
      DUPLICATE_WINDOW_MS
    );
    if (duplicate) return { id: duplicate.id, deduped: true as const };

    const stored = await saveFile(
      { buffer: resume.buffer, filename: resume.filename, mimeType: resume.mimeType },
      "resumes"
    );

    try {
      const application = await db.$transaction(async (tx) => {
        const created = await applicationRepository.create(tx, {
          job: { connect: { id: job.id } },
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          country: input.country,
          coverLetter: input.coverLetter,
          portfolio: input.portfolio,
          github: input.github,
          linkedin: input.linkedin,
          expectedSalary: input.expectedSalary,
          noticePeriod: input.noticePeriod,
          yearsOfExperience: input.yearsOfExperience,
          education: input.education,
          resumeFilename: resume.filename,
          ipAddress: meta.ipAddress ?? undefined,
        });

        await applicationRepository.createAttachment(tx, {
          application: { connect: { id: created.id } },
          kind: "RESUME",
          filename: resume.filename,
          url: stored.url,
          storageKey: stored.storageKey,
          mimeType: resume.mimeType,
          size: resume.size,
          provider: stored.provider,
        });

        const withResume = await applicationRepository.update(tx, created.id, {
          resumeUrl: `/api/applications/${created.id}/resume`,
        });

        await applicationRepository.addStatusHistory(tx, {
          applicationId: created.id,
          oldStatus: null,
          newStatus: withResume.status,
          changedById: null,
        });

        await logActivity(tx, {
          entity: CAREER_ENTITY.APPLICATION,
          entityId: created.id,
          action: CAREER_ACTION.APPLICATION_CREATED,
          userId: null,
          metadata: { jobId: job.id, jobTitle: job.title },
        });

        return withResume;
      });

      await sendApplicationConfirmation(application, job.title);
      void notificationTriggers.atsNewApplication({
        applicationId: application.id,
        jobTitle: job.title,
        applicantName: `${application.firstName} ${application.lastName}`,
      });
      return { id: application.id, deduped: false as const };
    } catch (error) {
      // Roll back the orphaned upload if the DB transaction failed.
      await deleteFile(stored.provider, stored.storageKey);
      throw error;
    }
  },

  list(filter: ApplicationFilterInput) {
    return applicationRepository.list(filter);
  },

  async getDetail(id: string) {
    const application = await applicationRepository.findById(id);
    if (!application) return null;
    const activities = await db.activityLog.findMany({
      where: { entity: CAREER_ENTITY.APPLICATION, entityId: id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    return { application, activities };
  },

  getResumeAttachment(id: string) {
    return applicationRepository.getResumeAttachment(id);
  },

  jobFilterOptions() {
    return applicationRepository.jobOptionsForFilter();
  },

  async updateStatus(id: string, newStatus: ApplicationStatus, userId: string) {
    const existing = await db.application.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        email: true,
        firstName: true,
        job: { select: { title: true } },
      },
    });
    if (!existing) throw ApiError.notFound("Application not found");
    if (existing.status === newStatus) return;

    await db.$transaction(async (tx) => {
      await applicationRepository.update(tx, id, { status: newStatus });
      await applicationRepository.addStatusHistory(tx, {
        applicationId: id,
        oldStatus: existing.status,
        newStatus,
        changedById: userId,
      });
      await logActivity(tx, {
        entity: CAREER_ENTITY.APPLICATION,
        entityId: id,
        action: CAREER_ACTION.APPLICATION_STATUS_CHANGED,
        userId,
        metadata: { from: existing.status, to: newStatus },
      });
    });

    // Status-driven candidate emails (best-effort).
    if (newStatus === APPLICATION_STATUS.OFFER_SENT) {
      await sendOfferEmail(existing, existing.job.title);
    } else if (newStatus === APPLICATION_STATUS.REJECTED) {
      await sendRejectionEmail(existing, existing.job.title);
    }

    void notificationTriggers.atsApplicationStatusChanged({
      applicationId: id,
      jobTitle: existing.job.title,
      status: newStatus,
      actorId: userId,
    });
  },

  async addNote(id: string, note: string, userId: string) {
    const existing = await db.application.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw ApiError.notFound("Application not found");

    return db.$transaction(async (tx) => {
      const created = await applicationRepository.addNote(tx, {
        applicationId: id,
        authorId: userId,
        note,
      });
      await logActivity(tx, {
        entity: CAREER_ENTITY.APPLICATION,
        entityId: id,
        action: CAREER_ACTION.APPLICATION_NOTE_ADDED,
        userId,
      });
      return created;
    });
  },

  async setArchived(id: string, archived: boolean, userId: string) {
    const existing = await db.application.findUnique({
      where: { id },
      select: { id: true, isArchived: true },
    });
    if (!existing) throw ApiError.notFound("Application not found");
    if (existing.isArchived === archived) return;

    await db.$transaction(async (tx) => {
      await applicationRepository.update(tx, id, { isArchived: archived });
      await logActivity(tx, {
        entity: CAREER_ENTITY.APPLICATION,
        entityId: id,
        action: archived
          ? CAREER_ACTION.APPLICATION_ARCHIVED
          : CAREER_ACTION.APPLICATION_RESTORED,
        userId,
      });
    });
  },

  async deleteApplication(id: string, userId: string) {
    const existing = await db.application.findUnique({
      where: { id },
      select: { id: true, firstName: true, lastName: true },
    });
    if (!existing) throw ApiError.notFound("Application not found");
    const resume = await applicationRepository.getResumeAttachment(id);

    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: CAREER_ENTITY.APPLICATION,
        entityId: id,
        action: CAREER_ACTION.APPLICATION_DELETED,
        userId,
        metadata: { name: `${existing.firstName} ${existing.lastName}` },
      });
      await applicationRepository.delete(tx, id);
    });

    if (resume?.storageKey) {
      await deleteFile(resume.provider, resume.storageKey);
    }
  },

  async scheduleInterview(id: string, input: ScheduleInterviewInput, userId: string) {
    const existing = await db.application.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        email: true,
        firstName: true,
        job: { select: { title: true } },
      },
    });
    if (!existing) throw ApiError.notFound("Application not found");

    const scheduledAt = new Date(input.scheduledAt);

    const interview = await db.$transaction(async (tx) => {
      const created = await applicationRepository.createInterview(tx, {
        application: { connect: { id } },
        type: input.type as never,
        scheduledAt,
        durationMinutes: input.durationMinutes,
        location: input.location,
        notes: input.notes,
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      } as Prisma.InterviewCreateInput);

      await logActivity(tx, {
        entity: CAREER_ENTITY.APPLICATION,
        entityId: id,
        action: CAREER_ACTION.INTERVIEW_SCHEDULED,
        userId,
        metadata: { type: input.type, scheduledAt: scheduledAt.toISOString() },
      });

      if (existing.status !== APPLICATION_STATUS.INTERVIEW_SCHEDULED) {
        await applicationRepository.update(tx, id, {
          status: APPLICATION_STATUS.INTERVIEW_SCHEDULED as never,
        });
        await applicationRepository.addStatusHistory(tx, {
          applicationId: id,
          oldStatus: existing.status,
          newStatus: APPLICATION_STATUS.INTERVIEW_SCHEDULED as never,
          changedById: userId,
        });
        await logActivity(tx, {
          entity: CAREER_ENTITY.APPLICATION,
          entityId: id,
          action: CAREER_ACTION.APPLICATION_STATUS_CHANGED,
          userId,
          metadata: { from: existing.status, to: APPLICATION_STATUS.INTERVIEW_SCHEDULED },
        });
      }

      return created;
    });

    await sendInterviewInvitation(existing, existing.job.title, {
      type: interview.type,
      scheduledAt: interview.scheduledAt,
      location: interview.location,
    });

    void notificationTriggers.atsInterviewScheduled({
      applicationId: id,
      jobTitle: existing.job.title,
      actorId: userId,
    });

    return interview;
  },

  async getCareerDashboard(): Promise<{
    metrics: CareerDashboardMetrics;
    recentApplications: Awaited<ReturnType<typeof applicationRepository.list>>["items"];
  }> {
    const [openJobs, publishedJobs, grouped, recent] = await Promise.all([
      db.job.count({ where: { isPublished: true, isClosed: false, isArchived: false } }),
      db.job.count({ where: { isPublished: true, isArchived: false } }),
      db.application.groupBy({
        by: ["status"],
        where: { isArchived: false },
        _count: { _all: true },
      }),
      applicationRepository.list({ page: 1, pageSize: 5 }),
    ]);

    const counts = new Map<string, number>(grouped.map((g) => [g.status, g._count._all]));
    const get = (s: string) => counts.get(s) ?? 0;
    const totalApplications = grouped.reduce((sum, g) => sum + g._count._all, 0);

    if (!publishedJobs) logger.debug("No published jobs yet");

    return {
      metrics: {
        openJobs,
        publishedJobs,
        totalApplications,
        interviewScheduled: get("INTERVIEW_SCHEDULED"),
        offers: get("OFFER_SENT"),
        hired: get("HIRED"),
        rejected: get("REJECTED"),
        pendingReview: get("APPLIED"),
      },
      recentApplications: recent.items,
    };
  },
};
