import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { LeadStatus } from "@/generated/prisma/client";
import { leadRepository } from "@/features/leads/repository/lead-repository";
import { sendLeadEmails } from "@/features/leads/services/lead-emails";
import {
  logActivity,
  ACTIVITY_ENTITY,
  ACTIVITY_ACTION,
} from "@/features/leads/lib/activity";
import { LEAD_SOURCE_CONTACT_FORM } from "@/features/leads/lib/constants";
import { notificationTriggers } from "@/features/notifications/triggers";
import type { PublicLeadInput, LeadFilterInput } from "@/features/leads/validation/lead-schemas";
import type { LeadSubmissionMeta } from "@/features/leads/types";

const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;

export const leadService = {
  /** Public contact-form submission: dedupe → persist (+ history + audit) → email. */
  async submitPublicLead(input: PublicLeadInput, meta: LeadSubmissionMeta) {
    const duplicate = await leadRepository.findRecentDuplicate(
      input.email,
      input.message,
      DUPLICATE_WINDOW_MS
    );
    if (duplicate) {
      return { id: duplicate.id, deduped: true as const };
    }

    const lead = await db.$transaction(async (tx) => {
      const created = await leadRepository.create(tx, {
        fullName: input.fullName,
        companyName: input.companyName,
        email: input.email,
        phone: input.phone,
        country: input.country,
        companySize: input.companySize,
        industry: input.industry,
        serviceInterested: input.serviceInterested,
        estimatedBudget: input.estimatedBudget,
        projectTimeline: input.projectTimeline,
        message: input.message,
        source: input.source ?? LEAD_SOURCE_CONTACT_FORM,
        ipAddress: meta.ipAddress ?? undefined,
      });

      await leadRepository.addStatusHistory(tx, {
        leadId: created.id,
        oldStatus: null,
        newStatus: created.status,
        changedById: null,
      });

      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: created.id,
        action: ACTIVITY_ACTION.LEAD_CREATED,
        userId: null,
        metadata: { source: input.source ?? LEAD_SOURCE_CONTACT_FORM },
      });

      return created;
    });

    // Emails run after the lead is safely persisted; never block on failure.
    await sendLeadEmails(lead);
    void notificationTriggers.crmNewLead(lead);

    return { id: lead.id, deduped: false as const };
  },

  list(filter: LeadFilterInput) {
    return leadRepository.list(filter);
  },

  async getDetail(id: string) {
    const lead = await leadRepository.findById(id);
    if (!lead) return null;
    const activities = await leadRepository.getActivitiesForEntity(
      ACTIVITY_ENTITY.LEAD,
      id
    );
    return { lead, activities };
  },

  getAssignableUsers() {
    return leadRepository.getAssignableUsers();
  },

  async updateStatus(id: string, newStatus: LeadStatus, userId: string) {
    const existing = await db.lead.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!existing) throw ApiError.notFound("Lead not found");
    if (existing.status === newStatus) return;

    await db.$transaction(async (tx) => {
      await leadRepository.update(tx, id, { status: newStatus });
      await leadRepository.addStatusHistory(tx, {
        leadId: id,
        oldStatus: existing.status,
        newStatus,
        changedById: userId,
      });
      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: id,
        action: ACTIVITY_ACTION.LEAD_STATUS_CHANGED,
        userId,
        metadata: { from: existing.status, to: newStatus },
      });
    });

    void notificationTriggers.crmLeadStatusChanged({
      leadId: id,
      from: existing.status,
      to: newStatus,
      actorId: userId,
    });
  },

  async assign(id: string, assignedUserId: string | null, userId: string) {
    const existing = await db.lead.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw ApiError.notFound("Lead not found");

    if (assignedUserId) {
      const user = await db.user.findUnique({
        where: { id: assignedUserId },
        select: { id: true },
      });
      if (!user) throw ApiError.badRequest("Assigned user does not exist");
    }

    await db.$transaction(async (tx) => {
      await leadRepository.update(tx, id, {
        assignedUser: assignedUserId
          ? { connect: { id: assignedUserId } }
          : { disconnect: true },
      });
      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: id,
        action: ACTIVITY_ACTION.LEAD_ASSIGNED,
        userId,
        metadata: { assignedUserId },
      });
    });

    if (assignedUserId) {
      void notificationTriggers.crmLeadAssigned({ leadId: id, assignedUserId, actorId: userId });
    }
  },

  async addNote(id: string, note: string, userId: string) {
    const existing = await db.lead.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw ApiError.notFound("Lead not found");

    return db.$transaction(async (tx) => {
      const created = await leadRepository.addNote(tx, {
        leadId: id,
        authorId: userId,
        note,
      });
      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: id,
        action: ACTIVITY_ACTION.LEAD_NOTE_ADDED,
        userId,
      });
      return created;
    });
  },

  async setArchived(id: string, archived: boolean, userId: string) {
    const existing = await db.lead.findUnique({
      where: { id },
      select: { id: true, isArchived: true },
    });
    if (!existing) throw ApiError.notFound("Lead not found");
    if (existing.isArchived === archived) return;

    await db.$transaction(async (tx) => {
      await leadRepository.update(tx, id, { isArchived: archived });
      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: id,
        action: archived
          ? ACTIVITY_ACTION.LEAD_ARCHIVED
          : ACTIVITY_ACTION.LEAD_RESTORED,
        userId,
      });
    });
  },

  async delete(id: string, userId: string) {
    const existing = await db.lead.findUnique({
      where: { id },
      select: { id: true, companyName: true, email: true },
    });
    if (!existing) throw ApiError.notFound("Lead not found");

    await db.$transaction(async (tx) => {
      // Log before delete so the audit trail survives (activity logs are not
      // FK-linked to the lead, so they persist after cascade deletion).
      await logActivity(tx, {
        entity: ACTIVITY_ENTITY.LEAD,
        entityId: id,
        action: ACTIVITY_ACTION.LEAD_DELETED,
        userId,
        metadata: { companyName: existing.companyName, email: existing.email },
      });
      await leadRepository.delete(tx, id);
    });
  },

  async getDashboardData() {
    const [metrics, recentLeads, recentActivities] = await Promise.all([
      leadRepository.getDashboardMetrics(),
      leadRepository.getRecentLeads(5),
      leadRepository.getRecentActivities(6),
    ]);
    return { metrics, recentLeads, recentActivities };
  },
};
