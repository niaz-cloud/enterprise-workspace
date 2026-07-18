import { db } from "@/lib/db";
import type { Prisma, ApplicationStatus } from "@/generated/prisma/client";
import {
  resolvePagination,
  buildPaginationMeta,
  type Paginated,
} from "@/lib/pagination";
import {
  APPLICATION_PAGE_SIZE_DEFAULT,
  APPLICATION_PAGE_SIZE_MAX,
} from "@/features/careers/lib/constants";
import type { ApplicationFilterInput } from "@/features/careers/validation/application-schemas";
import type {
  ApplicationListItem,
  ApplicationDetail,
} from "@/features/careers/types";

const authorSelect = { id: true, name: true, email: true } as const;

function buildWhere(filter: ApplicationFilterInput): Prisma.ApplicationWhereInput {
  const where: Prisma.ApplicationWhereInput = {
    isArchived: filter.archived === "true",
  };
  if (filter.status) where.status = filter.status as ApplicationStatus;
  if (filter.jobId) where.jobId = filter.jobId;
  if (filter.country) where.country = filter.country;
  if (filter.search) {
    where.OR = [
      { firstName: { contains: filter.search, mode: "insensitive" } },
      { lastName: { contains: filter.search, mode: "insensitive" } },
      { email: { contains: filter.search, mode: "insensitive" } },
    ];
  }
  return where;
}

export const applicationRepository = {
  create(client: Prisma.TransactionClient, data: Prisma.ApplicationCreateInput) {
    return client.application.create({ data });
  },

  update(
    client: Prisma.TransactionClient,
    id: string,
    data: Prisma.ApplicationUpdateInput
  ) {
    return client.application.update({ where: { id }, data });
  },

  delete(client: Prisma.TransactionClient, id: string) {
    return client.application.delete({ where: { id } });
  },

  createAttachment(
    client: Prisma.TransactionClient,
    data: Prisma.AttachmentCreateInput
  ) {
    return client.attachment.create({ data });
  },

  addStatusHistory(
    client: Prisma.TransactionClient,
    input: {
      applicationId: string;
      oldStatus: ApplicationStatus | null;
      newStatus: ApplicationStatus;
      changedById: string | null;
    }
  ) {
    return client.applicationStatusHistory.create({ data: input });
  },

  addNote(
    client: Prisma.TransactionClient,
    input: { applicationId: string; authorId: string | null; note: string }
  ) {
    return client.candidateNote.create({ data: input });
  },

  createInterview(
    client: Prisma.TransactionClient,
    data: Prisma.InterviewCreateInput
  ) {
    return client.interview.create({ data });
  },

  async findRecentDuplicate(jobId: string, email: string, sinceMs: number) {
    return db.application.findFirst({
      where: { jobId, email, createdAt: { gte: new Date(Date.now() - sinceMs) } },
      select: { id: true },
    });
  },

  async list(filter: ApplicationFilterInput): Promise<Paginated<ApplicationListItem>> {
    const where = buildWhere(filter);
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      {
        defaultPageSize: APPLICATION_PAGE_SIZE_DEFAULT,
        maxPageSize: APPLICATION_PAGE_SIZE_MAX,
      }
    );
    const orderBy: Prisma.ApplicationOrderByWithRelationInput = {
      [filter.sort ?? "createdAt"]: filter.order ?? "desc",
    };

    const [items, total] = await Promise.all([
      db.application.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { job: { select: { id: true, title: true, slug: true } } },
      }),
      db.application.count({ where }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findById(id: string): Promise<ApplicationDetail | null> {
    return db.application.findUnique({
      where: { id },
      include: {
        job: { select: { id: true, title: true, slug: true } },
        notes: {
          orderBy: { createdAt: "desc" },
          include: { author: { select: authorSelect } },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
          include: { changedBy: { select: authorSelect } },
        },
        interviews: {
          orderBy: { scheduledAt: "desc" },
          include: { participants: { include: { user: { select: authorSelect } } } },
        },
        attachments: { orderBy: { createdAt: "desc" } },
      },
    });
  },

  getResumeAttachment(applicationId: string) {
    return db.attachment.findFirst({
      where: { applicationId, kind: "RESUME" },
      orderBy: { createdAt: "desc" },
    });
  },

  jobOptionsForFilter() {
    return db.job.findMany({
      where: { applications: { some: {} } },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    });
  },
};
