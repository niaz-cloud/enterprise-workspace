import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { resolvePagination, buildPaginationMeta, type Paginated } from "@/lib/pagination";
import type { ClientListItem, HomepageClient } from "@/features/projects/types";
import type { ClientFilterInput } from "@/features/projects/validation/schemas";

export const clientRepository = {
  async list(filter: ClientFilterInput): Promise<Paginated<ClientListItem>> {
    const where: Prisma.ClientWhereInput = {
      isArchived: filter.archived === "true",
    };
    if (filter.status) where.status = filter.status;
    if (filter.search) {
      where.OR = [
        { companyName: { contains: filter.search, mode: "insensitive" } },
        { contactPerson: { contains: filter.search, mode: "insensitive" } },
        { email: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 12, maxPageSize: 50 }
    );

    const [rows, total] = await Promise.all([
      db.client.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        select: {
          id: true,
          companyName: true,
          industry: true,
          contactPerson: true,
          email: true,
          logoUrl: true,
          status: true,
          isArchived: true,
          createdAt: true,
          _count: { select: { projects: true } },
        },
      }),
      db.client.count({ where }),
    ]);

    const items: ClientListItem[] = rows.map((r) => ({
      id: r.id,
      companyName: r.companyName,
      industry: r.industry,
      contactPerson: r.contactPerson,
      email: r.email,
      logoUrl: r.logoUrl,
      status: r.status,
      isArchived: r.isArchived,
      projectCount: r._count.projects,
      createdAt: r.createdAt,
    }));

    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findById(id: string) {
    return db.client.findUnique({ where: { id } });
  },

  /** Published clients flagged for the public homepage "Trusted by" section. */
  listForHomepage(): Promise<HomepageClient[]> {
    return db.client.findMany({
      where: { showOnHomepage: true, published: true, isArchived: false },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, companyName: true, logoUrl: true, industry: true, country: true, website: true, shortDescription: true },
    });
  },

  /** The Client a portal user is linked to (via User.clientId). */
  async forUser(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { client: { select: { id: true, companyName: true, logoUrl: true, status: true } } },
    });
    return user?.client ?? null;
  },

  listSelectable() {
    return db.client.findMany({
      where: { isArchived: false },
      select: { id: true, companyName: true },
      orderBy: { companyName: "asc" },
    });
  },

  create(data: Prisma.ClientCreateInput) {
    return db.client.create({ data });
  },
  update(id: string, data: Prisma.ClientUpdateInput) {
    return db.client.update({ where: { id }, data });
  },
  setArchived(id: string, archived: boolean) {
    return db.client.update({ where: { id }, data: { isArchived: archived } });
  },
};
