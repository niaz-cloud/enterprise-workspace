import { db } from "@/lib/db";
import type { Prisma, ContractStatus } from "@/generated/prisma/client";
import { resolvePagination, buildPaginationMeta, type Paginated } from "@/lib/pagination";
import type { ContractListItem } from "@/features/sales/types";

export const contractRepository = {
  async list(filter: { page?: number; pageSize?: number; search?: string; status?: ContractStatus }): Promise<Paginated<ContractListItem>> {
    const where: Prisma.ContractWhereInput = {};
    if (filter.status) where.status = filter.status;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { number: { contains: filter.search, mode: "insensitive" } },
      ];
    }
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 15, maxPageSize: 50 }
    );
    const [items, total] = await Promise.all([
      db.contract.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
      db.contract.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findRaw(id: string) {
    return db.contract.findUnique({ where: { id } });
  },
  create(data: Prisma.ContractCreateInput) {
    return db.contract.create({ data });
  },
  update(id: string, data: Prisma.ContractUpdateInput) {
    return db.contract.update({ where: { id }, data });
  },
  delete(id: string) {
    return db.contract.delete({ where: { id } });
  },
  count() {
    return db.contract.count();
  },
  /** Active contracts expiring within `days`. */
  expiringSoon(days = 30) {
    const now = new Date();
    const until = new Date(now.getTime() + days * 86_400_000);
    return db.contract.findMany({
      where: { status: "ACTIVE", endDate: { gte: now, lte: until } },
      orderBy: { endDate: "asc" },
      take: 20,
    });
  },
};
