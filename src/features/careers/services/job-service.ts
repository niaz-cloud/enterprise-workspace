import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type {
  Prisma,
  EmploymentType,
  ExperienceLevel,
  WorkMode,
} from "@/generated/prisma/client";
import { jobRepository } from "@/features/careers/repository/job-repository";
import { slugify } from "@/features/careers/lib/slug";
import { notificationTriggers } from "@/features/notifications/triggers";
import {
  logActivity,
  CAREER_ENTITY,
  CAREER_ACTION,
} from "@/features/careers/lib/activity";
import type { JobInput, JobFilterInput } from "@/features/careers/validation/job-schemas";

async function ensureUniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "job";
  let slug = root;
  let n = 1;
  while (await jobRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

function scalarFields(input: JobInput) {
  return {
    title: input.title,
    employmentType: input.employmentType as EmploymentType,
    experienceLevel: input.experienceLevel as ExperienceLevel,
    location: input.location,
    workMode: input.workMode as WorkMode,
    salaryRange: input.salaryRange ?? null,
    technologyStack: input.technologyStack,
    description: input.description,
    responsibilities: input.responsibilities,
    requirements: input.requirements,
    benefits: input.benefits,
  };
}

export const jobService = {
  async createJob(input: JobInput, userId: string) {
    const slug = await ensureUniqueSlug(input.slug ?? slugify(input.title));

    const job = await db.$transaction(async (tx) => {
      const data: Prisma.JobCreateInput = {
        ...scalarFields(input),
        slug,
        isPublished: input.isPublished,
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      };
      if (input.department) {
        const dep = await jobRepository.upsertDepartment(tx, input.department);
        data.department = { connect: { id: dep.id } };
      }

      const created = await jobRepository.create(tx, data);
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: created.id,
        action: CAREER_ACTION.JOB_CREATED,
        userId,
        metadata: { title: created.title },
      });
      if (input.isPublished) {
        await logActivity(tx, {
          entity: CAREER_ENTITY.JOB,
          entityId: created.id,
          action: CAREER_ACTION.JOB_PUBLISHED,
          userId,
        });
      }
      return created;
    });

    void notificationTriggers.atsJobCreated({ jobId: job.id, title: job.title, actorId: userId });
    return job;
  },

  async updateJob(id: string, input: JobInput, userId: string) {
    const existing = await jobRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Job not found");

    const slug =
      input.slug && input.slug !== existing.slug
        ? await ensureUniqueSlug(input.slug, id)
        : existing.slug;

    return db.$transaction(async (tx) => {
      const data: Prisma.JobUpdateInput = { ...scalarFields(input), slug };
      if (input.department) {
        const dep = await jobRepository.upsertDepartment(tx, input.department);
        data.department = { connect: { id: dep.id } };
      } else {
        data.department = { disconnect: true };
      }
      const updated = await jobRepository.update(tx, id, data);
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: id,
        action: CAREER_ACTION.JOB_UPDATED,
        userId,
      });
      return updated;
    });
  },

  async setPublished(id: string, published: boolean, userId: string) {
    const existing = await jobRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Job not found");
    if (existing.isPublished === published) return;

    await db.$transaction(async (tx) => {
      await jobRepository.update(tx, id, { isPublished: published });
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: id,
        action: published ? CAREER_ACTION.JOB_PUBLISHED : CAREER_ACTION.JOB_UNPUBLISHED,
        userId,
      });
    });
  },

  async setClosed(id: string, closed: boolean, userId: string) {
    const existing = await jobRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Job not found");
    if (existing.isClosed === closed) return;

    await db.$transaction(async (tx) => {
      await jobRepository.update(tx, id, { isClosed: closed });
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: id,
        action: closed ? CAREER_ACTION.JOB_CLOSED : CAREER_ACTION.JOB_REOPENED,
        userId,
      });
    });
  },

  async setArchived(id: string, archived: boolean, userId: string) {
    const existing = await jobRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Job not found");
    if (existing.isArchived === archived) return;

    await db.$transaction(async (tx) => {
      await jobRepository.update(tx, id, { isArchived: archived });
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: id,
        action: archived ? CAREER_ACTION.JOB_ARCHIVED : CAREER_ACTION.JOB_RESTORED,
        userId,
      });
    });
  },

  async duplicate(id: string, userId: string) {
    const source = await jobRepository.findRawById(id);
    if (!source) throw ApiError.notFound("Job not found");

    const slug = await ensureUniqueSlug(slugify(`${source.title}-copy`));

    return db.$transaction(async (tx) => {
      const data: Prisma.JobCreateInput = {
        title: `${source.title} (Copy)`,
        slug,
        employmentType: source.employmentType,
        experienceLevel: source.experienceLevel,
        location: source.location,
        workMode: source.workMode,
        salaryRange: source.salaryRange,
        technologyStack: source.technologyStack,
        description: source.description,
        responsibilities: source.responsibilities,
        requirements: source.requirements,
        benefits: source.benefits,
        isPublished: false,
        isClosed: false,
        ...(source.departmentId ? { department: { connect: { id: source.departmentId } } } : {}),
        ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
      };
      const created = await jobRepository.create(tx, data);
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: created.id,
        action: CAREER_ACTION.JOB_DUPLICATED,
        userId,
        metadata: { sourceId: id },
      });
      return created;
    });
  },

  async deleteJob(id: string, userId: string) {
    const existing = await jobRepository.findRawById(id);
    if (!existing) throw ApiError.notFound("Job not found");

    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: CAREER_ENTITY.JOB,
        entityId: id,
        action: CAREER_ACTION.JOB_DELETED,
        userId,
        metadata: { title: existing.title },
      });
      await jobRepository.delete(tx, id);
    });
  },

  getJob(id: string) {
    return jobRepository.findById(id);
  },

  async getJobForEdit(id: string) {
    const job = await jobRepository.findById(id);
    if (!job) return null;
    const applicationCount = await db.application.count({ where: { jobId: id } });
    return { job, applicationCount };
  },

  listJobs(filter: JobFilterInput) {
    return jobRepository.list(filter);
  },

  listPublished(filter?: JobFilterInput) {
    return jobRepository.listPublished(filter);
  },

  getPublishedBySlug(slug: string) {
    return jobRepository.getPublishedBySlug(slug);
  },

  listPublicDepartments() {
    return jobRepository.listDepartmentsForFilter();
  },

  listAllDepartments() {
    return jobRepository.listAllDepartments();
  },
};
