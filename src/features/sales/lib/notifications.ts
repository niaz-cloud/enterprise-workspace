import { notificationService } from "@/features/notifications/services/notification-service";

/**
 * Sales notifications reuse the existing notification engine, targeting specific
 * users (deal owner, project manager) under the SYSTEM module — no new
 * NotificationModule value required.
 */
export const salesNotifications = {
  dealWon(p: { ownerId?: string | null; title: string; opportunityId: string; actorId?: string | null }) {
    if (!p.ownerId) return Promise.resolve(null);
    return notificationService.emitToUsers([p.ownerId], {
      module: "SYSTEM",
      type: "SUCCESS",
      priority: "HIGH",
      title: "Deal won 🎉",
      body: `“${p.title}” has been marked Won.`,
      url: `/admin/sales/opportunities/${p.opportunityId}`,
      entityType: "Opportunity",
      entityId: p.opportunityId,
      actorId: p.actorId ?? null,
    });
  },

  proposalAccepted(p: { ownerId?: string | null; title: string; proposalId: string; actorId?: string | null }) {
    if (!p.ownerId) return Promise.resolve(null);
    return notificationService.emitToUsers([p.ownerId], {
      module: "SYSTEM",
      type: "SUCCESS",
      priority: "HIGH",
      title: "Proposal accepted",
      body: `The proposal “${p.title}” was accepted.`,
      url: `/admin/sales/proposals/${p.proposalId}`,
      entityType: "Proposal",
      entityId: p.proposalId,
      actorId: p.actorId ?? null,
    });
  },

  onboardingReady(p: { managerId?: string | null; clientName: string; projectId: string; actorId?: string | null }) {
    if (!p.managerId) return Promise.resolve(null);
    return notificationService.emitToUsers([p.managerId], {
      module: "SYSTEM",
      type: "INFO",
      priority: "HIGH",
      title: "New project to onboard",
      body: `A project for ${p.clientName} was created from a won deal.`,
      url: `/admin/projects/${p.projectId}`,
      entityType: "Project",
      entityId: p.projectId,
      actorId: p.actorId ?? null,
    });
  },

  activityReminder(p: { ownerId?: string | null; subject: string; opportunityId?: string | null }) {
    if (!p.ownerId) return Promise.resolve(null);
    return notificationService.emitToUsers([p.ownerId], {
      module: "SYSTEM",
      type: "INFO",
      priority: "MEDIUM",
      title: "Sales activity due",
      body: `Reminder: “${p.subject}”.`,
      url: p.opportunityId ? `/admin/sales/opportunities/${p.opportunityId}` : "/admin/sales",
    });
  },
};
