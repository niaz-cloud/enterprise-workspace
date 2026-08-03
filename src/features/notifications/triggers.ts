import { notificationService } from "@/features/notifications/services/notification-service";

/** "MEETING_SCHEDULED" → "Meeting scheduled". */
function pretty(value: string): string {
  const s = value.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Central catalog of notification events. Feature services call these AFTER
 * their transaction commits (fire-and-forget), mirroring the email pattern.
 * All calls are non-throwing (the engine swallows its own errors).
 */
export const notificationTriggers = {
  /* ------------------------------- CRM -------------------------------- */
  crmNewLead(lead: { id: string; companyName: string | null; fullName: string }) {
    const companyName = lead.companyName || "an unspecified company";
    return notificationService.emit({
      module: "CRM",
      type: "INFO",
      priority: "MEDIUM",
      title: `New lead: ${companyName}`,
      body: `${lead.fullName} from ${companyName} submitted an inquiry.`,
      url: `/admin/leads/${lead.id}`,
      entityType: "Lead",
      entityId: lead.id,
    });
  },
  crmLeadAssigned(params: { leadId: string; assignedUserId: string; actorId: string; label?: string }) {
    return notificationService.emitToUsers([params.assignedUserId], {
      module: "CRM",
      type: "INFO",
      priority: "MEDIUM",
      title: "A lead was assigned to you",
      body: params.label ? `You were assigned the lead “${params.label}”.` : "You were assigned a new lead.",
      url: `/admin/leads/${params.leadId}`,
      entityType: "Lead",
      entityId: params.leadId,
      actorId: params.actorId,
    });
  },
  crmLeadStatusChanged(params: { leadId: string; from: string; to: string; actorId: string; label?: string }) {
    return notificationService.emit({
      module: "CRM",
      type: "INFO",
      priority: "LOW",
      title: "Lead status changed",
      body: `${params.label ? `“${params.label}”` : "A lead"} moved from ${pretty(params.from)} to ${pretty(params.to)}.`,
      url: `/admin/leads/${params.leadId}`,
      entityType: "Lead",
      entityId: params.leadId,
      actorId: params.actorId,
    });
  },

  /* ------------------------------- ATS -------------------------------- */
  atsJobCreated(params: { jobId: string; title: string; actorId: string }) {
    return notificationService.emit({
      module: "ATS",
      type: "INFO",
      priority: "LOW",
      title: "New job created",
      body: `The job “${params.title}” was created.`,
      url: `/admin/jobs/${params.jobId}`,
      entityType: "Job",
      entityId: params.jobId,
      actorId: params.actorId,
    });
  },
  atsNewApplication(params: { applicationId: string; jobTitle: string; applicantName: string }) {
    return notificationService.emit({
      module: "ATS",
      type: "INFO",
      priority: "HIGH",
      title: "New application received",
      body: `${params.applicantName} applied for ${params.jobTitle}.`,
      url: `/admin/applications/${params.applicationId}`,
      entityType: "Application",
      entityId: params.applicationId,
    });
  },
  atsInterviewScheduled(params: { applicationId: string; jobTitle: string; actorId: string }) {
    return notificationService.emit({
      module: "ATS",
      type: "INFO",
      priority: "MEDIUM",
      title: "Interview scheduled",
      body: `An interview was scheduled for the ${params.jobTitle} application.`,
      url: `/admin/applications/${params.applicationId}`,
      entityType: "Application",
      entityId: params.applicationId,
      actorId: params.actorId,
    });
  },
  atsApplicationStatusChanged(params: { applicationId: string; jobTitle: string; status: string; actorId: string }) {
    const hired = params.status === "HIRED";
    const offer = params.status === "OFFER_SENT";
    return notificationService.emit({
      module: "ATS",
      type: hired ? "SUCCESS" : "INFO",
      priority: hired || offer ? "HIGH" : "MEDIUM",
      title: hired ? "Candidate hired" : offer ? "Offer sent" : "Candidate status changed",
      body: `${params.jobTitle} application moved to ${pretty(params.status)}.`,
      url: `/admin/applications/${params.applicationId}`,
      entityType: "Application",
      entityId: params.applicationId,
      actorId: params.actorId,
    });
  },

  /* ------------------------------- CMS -------------------------------- */
  cmsPagePublished(params: { pageId: string; title: string; actorId: string }) {
    return notificationService.emit({
      module: "CMS",
      type: "SUCCESS",
      priority: "MEDIUM",
      title: "Page published",
      body: `The page “${params.title}” is now live.`,
      url: `/admin/cms/pages/${params.pageId}`,
      entityType: "CmsPage",
      entityId: params.pageId,
      actorId: params.actorId,
    });
  },

  /* ------------------------------- Blog ------------------------------- */
  blogPostPublished(params: { postId: string; title: string; scheduled: boolean; actorId: string }) {
    return notificationService.emit({
      module: "BLOG",
      type: "SUCCESS",
      priority: "MEDIUM",
      title: params.scheduled ? "Article scheduled" : "Article published",
      body: params.scheduled
        ? `“${params.title}” is scheduled to publish.`
        : `“${params.title}” is now live in the Knowledge Center.`,
      url: `/admin/blog/${params.postId}`,
      entityType: "BlogPost",
      entityId: params.postId,
      actorId: params.actorId,
    });
  },

  /* ------------------------------ Media ------------------------------- */
  mediaUploaded(params: { mediaId: string; name: string; actorId: string }) {
    return notificationService.emit({
      module: "MEDIA",
      type: "INFO",
      priority: "LOW",
      title: "Asset uploaded",
      body: `“${params.name}” was added to the media library.`,
      url: "/admin/media",
      entityType: "Media",
      entityId: params.mediaId,
      actorId: params.actorId,
    });
  },
  mediaDeleted(params: { mediaId: string; name: string; actorId: string }) {
    return notificationService.emit({
      module: "MEDIA",
      type: "WARNING",
      priority: "LOW",
      title: "Asset deleted",
      body: `“${params.name}” was moved to trash.`,
      url: "/admin/media",
      entityType: "Media",
      entityId: params.mediaId,
      actorId: params.actorId,
    });
  },

  /* ------------------------------- Auth ------------------------------- */
  authLoginAlert(params: { userId: string }) {
    return notificationService.emitToUsers([params.userId], {
      module: "AUTH",
      type: "INFO",
      priority: "LOW",
      title: "New sign-in to your account",
      body: "A new sign-in to your Midvoy admin account was detected.",
      url: "/admin",
    });
  },
  authUserCreated(params: { userId: string; name: string; role: string; actorId?: string }) {
    return notificationService.emit({
      module: "AUTH",
      type: "INFO",
      priority: "MEDIUM",
      title: "New user created",
      body: `${params.name} was added with the ${pretty(params.role)} role.`,
      url: "/admin",
      entityType: "User",
      entityId: params.userId,
      actorId: params.actorId ?? null,
    });
  },
  authRoleChanged(params: { userId: string; name: string; role: string; actorId?: string }) {
    return notificationService.emit({
      module: "AUTH",
      type: "WARNING",
      priority: "HIGH",
      title: "User role changed",
      body: `${params.name}'s role was changed to ${pretty(params.role)}.`,
      url: "/admin",
      entityType: "User",
      entityId: params.userId,
      actorId: params.actorId ?? null,
    });
  },
};
