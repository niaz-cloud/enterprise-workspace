import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { Prisma, SalesStage } from "@/generated/prisma/client";
import { opportunityRepository } from "@/features/sales/repository/opportunity-repository";
import { logSalesActivity, SALES_ENTITY } from "@/features/sales/lib/activity";
import { salesNotifications } from "@/features/sales/lib/notifications";
import { STAGE_PROBABILITY } from "@/features/sales/lib/constants";
import type { OpportunityInput, OpportunityFilterInput } from "@/features/sales/validation/schemas";

function oppData(input: OpportunityInput): Prisma.OpportunityUpdateInput {
  return {
    title: input.title,
    companyName: input.companyName,
    contactPerson: input.contactPerson,
    email: input.email,
    phone: input.phone,
    industry: input.industry,
    source: input.source,
    value: input.value,
    currency: input.currency,
    probability: input.probability,
    expectedCloseDate: input.expectedCloseDate,
    priority: input.priority,
    stage: input.stage,
    notes: input.notes,
    lostReason: input.lostReason,
    ownerId: input.ownerId,
    leadId: input.leadId,
  };
}

export const opportunityService = {
  board(filter?: { search?: string; priority?: string; ownerId?: string }) {
    return opportunityRepository.board(filter);
  },
  list(filter: OpportunityFilterInput) {
    return opportunityRepository.list(filter);
  },
  getDetail(id: string) {
    return opportunityRepository.findDetail(id);
  },
  listOwners() {
    return opportunityRepository.listOwners();
  },

  async create(input: OpportunityInput, userId: string) {
    const opp = await opportunityRepository.create({
      ...(oppData(input) as Prisma.OpportunityCreateInput),
      createdById: userId || null,
    });
    await opportunityRepository.addStageHistory({
      opportunity: { connect: { id: opp.id } },
      fromStage: null,
      toStage: opp.stage,
      changedById: userId,
    });
    await logSalesActivity(db, { entity: SALES_ENTITY.OPPORTUNITY, entityId: opp.id, action: "opportunity.created", userId, metadata: { title: input.title } });
    return opp;
  },

  async update(id: string, input: OpportunityInput, userId: string) {
    const existing = await opportunityRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Opportunity not found");
    await opportunityRepository.update(id, oppData(input));
    await logSalesActivity(db, { entity: SALES_ENTITY.OPPORTUNITY, entityId: id, action: "opportunity.updated", userId });
    if (input.stage !== existing.stage) {
      await opportunityRepository.addStageHistory({ opportunity: { connect: { id } }, fromStage: existing.stage, toStage: input.stage, changedById: userId });
      if (input.stage === "WON") {
        void salesNotifications.dealWon({ ownerId: input.ownerId ?? existing.ownerId, title: input.title, opportunityId: id, actorId: userId });
      }
    }
  },

  async move(id: string, stage: SalesStage, boardOrder: number, userId: string) {
    const existing = await opportunityRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Opportunity not found");
    await opportunityRepository.move(id, stage, boardOrder, STAGE_PROBABILITY[stage]);
    if (stage !== existing.stage) {
      await opportunityRepository.addStageHistory({ opportunity: { connect: { id } }, fromStage: existing.stage, toStage: stage, changedById: userId });
      await logSalesActivity(db, { entity: SALES_ENTITY.OPPORTUNITY, entityId: id, action: "opportunity.stage_changed", userId, metadata: { from: existing.stage, to: stage } });
      if (stage === "WON") {
        void salesNotifications.dealWon({ ownerId: existing.ownerId, title: existing.title, opportunityId: id, actorId: userId });
      }
    }
  },

  async delete(id: string, userId: string) {
    const existing = await opportunityRepository.findRaw(id);
    if (!existing) throw ApiError.notFound("Opportunity not found");
    await opportunityRepository.delete(id);
    await logSalesActivity(db, { entity: SALES_ENTITY.OPPORTUNITY, entityId: id, action: "opportunity.deleted", userId });
  },

  /** Automation: convert a qualified lead into an opportunity (Part 12). */
  async createFromLead(leadId: string, userId: string) {
    const lead = await opportunityRepository.getLeadForConversion(leadId);
    if (!lead) throw ApiError.notFound("Lead not found");
    const opp = await opportunityRepository.create({
      title: `${lead.companyName} — Opportunity`,
      companyName: lead.companyName,
      contactPerson: lead.fullName,
      email: lead.email,
      phone: lead.phone,
      industry: lead.industry,
      source: lead.source,
      stage: "QUALIFIED",
      probability: STAGE_PROBABILITY.QUALIFIED,
      leadId,
      ownerId: lead.assignedUserId,
      createdById: userId || null,
    });
    await opportunityRepository.addStageHistory({ opportunity: { connect: { id: opp.id } }, fromStage: null, toStage: "QUALIFIED", changedById: userId });
    await logSalesActivity(db, { entity: SALES_ENTITY.OPPORTUNITY, entityId: opp.id, action: "opportunity.from_lead", userId, metadata: { leadId } });
    return opp;
  },
};
