import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import {
  JOB_PAGE_SIZE_DEFAULT,
  JOB_PAGE_SIZE_MAX,
} from "@/features/careers/lib/constants";
import { slugify } from "@/features/careers/lib/slug";
import type { JobFilterInput } from "@/features/careers/validation/job-schemas";
import type {
  JobListItem,
  JobDetail,
  PublicJobSummary,
} from "@/features/careers/types";

function adminWhere(filter: JobFilterInput): Prisma.JobWhereInput {
  const where: Prisma.JobWhereInput = {};

  switch (filter.view) {
    case "published":
      where.isPublished = true;
      where.isClosed = false;
      where.isArchived = false;
      break;
    case "draft":
      where.isPublished = false;
      where.isArchived = false;
      break;
    case "closed":
      where.isClosed = true;
      where.isArchived = false;
      break;
    case "archived":
      where.isArchived = true;
      break;
    default:
      where.isArchived = false;
  }

  if (filter.department) where.department = { name: filter.department };
  if (filter.employmentType) where.employmentType = filter.employmentType as never;
  if (filter.experienceLevel) where.experienceLevel = filter.experienceLevel as never;
  if (filter.workMode) where.workMode = filter.workMode as never;
  if (filter.search) {
    where.OR = [
      { title: { contains: filter.search, mode: "insensitive" } },
      { location: { contains: filter.search, mode: "insensitive" } },
    ];
  }

  return where;
}

export const jobRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.JobCreateInput) {
    return client.job.create({ data });
  },

  update(client: Prisma.TransactionClient, id: string, data: Prisma.JobUpdateInput) {
    return client.job.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.job.delete({ where: { id } });
  },

  findById(id: string): Promise<JobDetail | null> {
    return db.job.findUnique({ where: { id }, include: { department: true } });
  },

  findRawById(id: string) {
    return db.job.findUnique({ where: { id } });
  },

  async list(filter: JobFilterInput): Promise<Paginated<JobListItem>> {
    const where = adminWhere(filter);
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: JOB_PAGE_SIZE_DEFAULT, maxPageSize: JOB_PAGE_SIZE_MAX }
    );
    const orderBy: Prisma.JobOrderByWithRelationInput = {
      [filter.sort ?? "createdAt"]: filter.order ?? "desc",
    };

    const [items, total] = await Promise.all([
      db.job.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          department: true,
          _count: { select: { applications: true } },
        },
      }),
      db.job.count({ where }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  async listPublished(filter: JobFilterInput = {}): Promise<PublicJobSummary[]> {
    const where: Prisma.JobWhereInput = {
      isPublished: true,
      isClosed: false,
      isArchived: false,
    };
    if (filter.department) where.department = { name: filter.department };
    if (filter.employmentType) where.employmentType = filter.employmentType as never;
    if (filter.experienceLevel) where.experienceLevel = filter.experienceLevel as never;
    if (filter.workMode) where.workMode = filter.workMode as never;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { location: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    const jobs = await db.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { department: true },
    });

    return jobs.map((j) => ({
      id: j.id,
      slug: j.slug,
      title: j.title,
      department: j.department?.name ?? null,
      location: j.location,
      employmentType: j.employmentType,
      experienceLevel: j.experienceLevel,
      workMode: j.workMode,
      technologyStack: j.technologyStack,
      description: j.description,
    }));
  },

  getPublishedBySlug(slug: string): Promise<JobDetail | null> {
    return db.job.findFirst({
      where: { slug, isPublished: true, isClosed: false, isArchived: false },
      include: { department: true },
    });
  },

  async slugExists(slug: string, exceptId?: string): Promise<boolean> {
    const existing = await db.job.findUnique({ where: { slug }, select: { id: true } });
    return !!existing && existing.id !== exceptId;
  },

  async upsertDepartment(client: Prisma.TransactionClient, name: string) {
    const slug = slugify(name);
    return client.department.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  },

  listDepartmentsForFilter(): Promise<{ name: string }[]> {
    return db.department.findMany({
      where: { jobs: { some: { isPublished: true, isClosed: false, isArchived: false } } },
      select: { name: true },
      orderBy: { name: "asc" },
    });
  },

  listAllDepartments(): Promise<{ id: string; name: string }[]> {
    return db.department.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  },
};
