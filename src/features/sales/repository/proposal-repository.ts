import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { resolvePagination, buildPaginationMeta, type Paginated } from "@/lib/pagination";
import type { ProposalListItem, ProposalDetail } from "@/features/sales/types";
import type { ProposalStatus } from "@/generated/prisma/client";

export const proposalRepository = {
  async list(filter: { page?: number; pageSize?: number; search?: string; status?: ProposalStatus }): Promise<Paginated<ProposalListItem>> {
    const where: Prisma.ProposalWhereInput = {};
    if (filter.status) where.status = filter.status;
    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: "insensitive" } },
        { clientName: { contains: filter.search, mode: "insensitive" } },
        { number: { contains: filter.search, mode: "insensitive" } },
      ];
    }
    const { page, pageSize, skip, take } = resolvePagination(
      { page: filter.page, pageSize: filter.pageSize },
      { defaultPageSize: 15, maxPageSize: 50 }
    );
    const [rows, total] = await Promise.all([
      db.proposal.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        select: { id: true, number: true, title: true, clientName: true, status: true, version: true, total: true, currency: true, createdAt: true },
      }),
      db.proposal.count({ where }),
    ]);
    return { items: rows, meta: buildPaginationMeta(total, page, pageSize) };
  },

  findRaw(id: string) {
    return db.proposal.findUnique({ where: { id } });
  },
  async findDetail(id: string): Promise<ProposalDetail | null> {
    const p = await db.proposal.findUnique({
      where: { id },
      include: { lineItems: { orderBy: { displayOrder: "asc" } } },
    });
    return p;
  },

  count() {
    return db.proposal.count();
  },

  create(client: Prisma.TransactionClient, data: Prisma.ProposalCreateInput) {
    return client.proposal.create({ data });
  },
  update(client: Prisma.TransactionClient, id: string, data: Prisma.ProposalUpdateInput) {
    return client.proposal.update({ where: { id }, data });
  },
  async replaceLineItems(
    client: Prisma.TransactionClient,
    proposalId: string,
    items: { description: string; quantity: number; unitPrice: number; type: "FIXED" | "HOURLY" }[]
  ) {
    await client.proposalLineItem.deleteMany({ where: { proposalId } });
    if (items.length) {
      await client.proposalLineItem.createMany({
        data: items.map((it, i) => ({ proposalId, description: it.description, quantity: it.quantity, unitPrice: it.unitPrice, type: it.type, displayOrder: i })),
      });
    }
  },
  delete(id: string) {
    return db.proposal.delete({ where: { id } });
  },
  updateStatus(id: string, data: Prisma.ProposalUpdateInput) {
    return db.proposal.update({ where: { id }, data });
  },
};
