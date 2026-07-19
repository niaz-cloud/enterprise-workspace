import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { ContractStatus } from "@/generated/prisma/client";
import { contractRepository } from "@/features/sales/repository/contract-repository";
import { logSalesActivity, SALES_ENTITY } from "@/features/sales/lib/activity";
import type { ContractInput } from "@/features/sales/validation/schemas";

function contractData(input: ContractInput) {
  return {
    number: input.number,
    title: input.title,
    opportunityId: input.opportunityId,
    proposalId: input.proposalId,
    clientId: input.clientId,
    status: input.status,
    value: input.value,
    currency: input.currency,
    startDate: input.startDate,
    endDate: input.endDate,
    renewalDate: input.renewalDate,
    signedDate: input.signedDate,
    documentUrl: input.documentUrl,
    notes: input.notes,
  };
}

export const contractService = {
  list(filter: { page?: number; pageSize?: number; search?: string; status?: ContractStatus }) {
    return contractRepository.list(filter);
  },
  getDetail(id: string) {
    return contractRepository.findRaw(id);
  },
  expiringSoon(days = 30) {
    return contractRepository.expiringSoon(days);
  },

  async create(input: ContractInput, userId: string) {
    const contract = await contractRepository.create({ ...contractData(input), createdById: userId || null });
    await logSalesActivity(db, { entity: SALES_ENTITY.CONTRACT, entityId: contract.id, action: "contract.created", userId, metadata: { number: input.number } });
    return contract;
  },

  async update(id: string, input: ContractInput, userId: string) {
    const existing = await contractRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Contract not found");
    await contractRepository.update(id, contractData(input));
    await logSalesActivity(db, { entity: SALES_ENTITY.CONTRACT, entityId: id, action: "contract.updated", userId });
  },

  async delete(id: string, userId: string) {
    const existing = await contractRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Contract not found");
    await contractRepository.delete(id);
    await logSalesActivity(db, { entity: SALES_ENTITY.CONTRACT, entityId: id, action: "contract.deleted", userId });
  },
};
