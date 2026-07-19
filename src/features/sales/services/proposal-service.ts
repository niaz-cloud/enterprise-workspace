import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma, ProposalStatus } from "@/generated/prisma/client";
import { proposalRepository } from "@/features/sales/repository/proposal-repository";
import { opportunityRepository } from "@/features/sales/repository/opportunity-repository";
import { onboardingService } from "@/features/sales/services/onboarding-service";
import { logSalesActivity, SALES_ENTITY } from "@/features/sales/lib/activity";
import { salesNotifications } from "@/features/sales/lib/notifications";
import type { ProposalInput } from "@/features/sales/validation/schemas";
import type { ProposalDetail } from "@/features/sales/types";

type LineItem = { description: string; quantity: number; unitPrice: number; type: "FIXED" | "HOURLY" };

function computeTotals(items: LineItem[], discountPct: number, taxPct: number) {
  const subtotal = Math.round(items.reduce((s, it) => s + it.quantity * it.unitPrice, 0));
  const afterDiscount = subtotal - Math.round((subtotal * discountPct) / 100);
  const total = afterDiscount + Math.round((afterDiscount * taxPct) / 100);
  return { subtotal, total };
}

function proposalFields(input: ProposalInput) {
  return {
    title: input.title,
    clientName: input.clientName,
    contactPerson: input.contactPerson,
    clientEmail: input.clientEmail,
    logoUrl: input.logoUrl,
    executiveSummary: input.executiveSummary,
    scopeOfWork: input.scopeOfWork,
    deliverables: input.deliverables,
    timelineText: input.timelineText,
    techStack: input.techStack,
    paymentSchedule: input.paymentSchedule,
    terms: input.terms,
    currency: input.currency,
    discountPct: input.discountPct,
    taxPct: input.taxPct,
  };
}

async function nextNumber(): Promise<string> {
  const n = await proposalRepository.count();
  return `PRO-${String(n + 1).padStart(4, "0")}`;
}

export const proposalService = {
  list(filter: { page?: number; pageSize?: number; search?: string; status?: ProposalStatus }) {
    return proposalRepository.list(filter);
  },
  getDetail(id: string) {
    return proposalRepository.findDetail(id);
  },

  async create(input: ProposalInput, userId: string) {
    const { subtotal, total } = computeTotals(input.lineItems, input.discountPct, input.taxPct);
    const number = await nextNumber();
    const proposal = await db.$transaction(async (tx) => {
      const p = await proposalRepository.create(tx, {
        ...proposalFields(input),
        number,
        subtotal,
        total,
        version: 1,
        createdById: userId || null,
        ...(input.opportunityId ? { opportunity: { connect: { id: input.opportunityId } } } : {}),
      });
      await proposalRepository.replaceLineItems(tx, p.id, input.lineItems);
      return p;
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.PROPOSAL, entityId: proposal.id, action: "proposal.created", userId, metadata: { number } });
    return proposal;
  },

  async update(id: string, input: ProposalInput, userId: string) {
    const existing = await proposalRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Proposal not found");
    const { subtotal, total } = computeTotals(input.lineItems, input.discountPct, input.taxPct);
    await db.$transaction(async (tx) => {
      await proposalRepository.update(tx, id, {
        ...proposalFields(input),
        subtotal,
        total,
        opportunity: input.opportunityId ? { connect: { id: input.opportunityId } } : { disconnect: true },
      });
      await proposalRepository.replaceLineItems(tx, id, input.lineItems);
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.PROPOSAL, entityId: id, action: "proposal.updated", userId });
  },

  async setStatus(id: string, status: ProposalStatus, userId: string) {
    const existing = await proposalRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Proposal not found");
    const data: Prisma.ProposalUpdateInput = { status };
    if (status === "SENT" && !existing.sentAt) data.sentAt = new Date();
    if (status === "ACCEPTED" && !existing.acceptedAt) data.acceptedAt = new Date();
    await proposalRepository.updateStatus(id, data);
    await logSalesActivity(db, { entity: SALES_ENTITY.PROPOSAL, entityId: id, action: `proposal.${status.toLowerCase()}`, userId });

    // Client onboarding automation on acceptance (Part 7).
    if (status === "ACCEPTED") {
      const owner = existing.opportunityId ? (await opportunityRepository.findRaw(existing.opportunityId))?.ownerId ?? null : null;
      const result = await onboardingService.onboardFromProposal(
        {
          proposalTitle: existing.title,
          clientName: existing.clientName,
          contactPerson: existing.contactPerson,
          clientEmail: existing.clientEmail,
          value: existing.total,
          currency: existing.currency,
          managerId: owner,
        },
        userId
      );
      void salesNotifications.proposalAccepted({ ownerId: owner, title: existing.title, proposalId: id, actorId: userId });
      return result;
    }
    return null;
  },

  /** Duplicate a proposal as a fresh DRAFT (new number, version 1). */
  async duplicate(id: string, userId: string) {
    const source = await proposalRepository.findDetail(id);
    if (!source) throw ApiError.notFound("Proposal not found");
    return this.cloneFrom(source, { title: `${source.title} (Copy)`, version: 1, parentId: null }, userId, "proposal.duplicated");
  },

  /** Create a new version of a proposal (parent chain, version + 1). */
  async newVersion(id: string, userId: string) {
    const source = await proposalRepository.findDetail(id);
    if (!source) throw ApiError.notFound("Proposal not found");
    return this.cloneFrom(source, { title: source.title, version: source.version + 1, parentId: source.parentId ?? source.id }, userId, "proposal.versioned");
  },

  async cloneFrom(source: ProposalDetail, overrides: { title: string; version: number; parentId: string | null }, userId: string, action: string) {
    const number = await nextNumber();
    const items: LineItem[] = source.lineItems.map((li) => ({ description: li.description, quantity: li.quantity, unitPrice: li.unitPrice, type: li.type }));
    const { subtotal, total } = computeTotals(items, source.discountPct, source.taxPct);
    const proposal = await db.$transaction(async (tx) => {
      const p = await proposalRepository.create(tx, {
        number,
        title: overrides.title,
        clientName: source.clientName,
        contactPerson: source.contactPerson,
        clientEmail: source.clientEmail,
        logoUrl: source.logoUrl,
        executiveSummary: source.executiveSummary,
        scopeOfWork: source.scopeOfWork,
        deliverables: source.deliverables,
        timelineText: source.timelineText,
        techStack: source.techStack,
        paymentSchedule: source.paymentSchedule,
        terms: source.terms,
        currency: source.currency,
        discountPct: source.discountPct,
        taxPct: source.taxPct,
        subtotal,
        total,
        status: "DRAFT",
        version: overrides.version,
        parentId: overrides.parentId,
        createdById: userId || null,
        ...(source.opportunityId ? { opportunity: { connect: { id: source.opportunityId } } } : {}),
      });
      await proposalRepository.replaceLineItems(tx, p.id, items);
      return p;
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.PROPOSAL, entityId: proposal.id, action, userId, metadata: { from: source.id } });
    return proposal;
  },

  async delete(id: string, userId: string) {
    const existing = await proposalRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Proposal not found");
    await proposalRepository.delete(id);
    await logSalesActivity(db, { entity: SALES_ENTITY.PROPOSAL, entityId: id, action: "proposal.deleted", userId });
  },
};
