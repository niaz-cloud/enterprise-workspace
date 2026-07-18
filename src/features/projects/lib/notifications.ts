import { notificationService } from "@/features/notifications/services/notification-service";

/**
 * PM notifications reuse the existing notification engine. They target specific
 * users via emitToUsers (assignee, project members) under the SYSTEM module, so
 * no new NotificationModule value is required.
 */
export const projectNotifications = {
  taskAssigned(p: { assigneeId: string; title: string; projectId: string; taskId: string; actorId?: string | null }) {
    return notificationService.emitToUsers([p.assigneeId], {
      module: "SYSTEM",
      type: "INFO",
      priority: "MEDIUM",
      title: "A task was assigned to you",
      body: `“${p.title}” is now assigned to you.`,
      url: `/admin/projects/${p.projectId}?task=${p.taskId}`,
      entityType: "Task",
      entityId: p.taskId,
      actorId: p.actorId ?? null,
    });
  },

  commentAdded(p: { userIds: string[]; taskTitle: string; projectId: string; taskId: string; actorId?: string | null }) {
    return notificationService.emitToUsers(p.userIds, {
      module: "SYSTEM",
      type: "INFO",
      priority: "LOW",
      title: "New comment on a task",
      body: `A comment was added to “${p.taskTitle}”.`,
      url: `/admin/projects/${p.projectId}?task=${p.taskId}`,
      entityType: "Task",
      entityId: p.taskId,
      actorId: p.actorId ?? null,
    });
  },

  sprintStarted(p: { userIds: string[]; sprintName: string; projectId: string; actorId?: string | null }) {
    return notificationService.emitToUsers(p.userIds, {
      module: "SYSTEM",
      type: "INFO",
      priority: "MEDIUM",
      title: "Sprint started",
      body: `Sprint “${p.sprintName}” has started.`,
      url: `/admin/projects/${p.projectId}/sprints`,
      entityType: "Sprint",
      entityId: p.projectId,
      actorId: p.actorId ?? null,
    });
  },

  sprintCompleted(p: { userIds: string[]; sprintName: string; projectId: string; actorId?: string | null }) {
    return notificationService.emitToUsers(p.userIds, {
      module: "SYSTEM",
      type: "SUCCESS",
      priority: "MEDIUM",
      title: "Sprint completed",
      body: `Sprint “${p.sprintName}” is complete.`,
      url: `/admin/projects/${p.projectId}/sprints`,
      entityType: "Sprint",
      entityId: p.projectId,
      actorId: p.actorId ?? null,
    });
  },

  projectCompleted(p: { userIds: string[]; projectName: string; projectId: string; actorId?: string | null }) {
    return notificationService.emitToUsers(p.userIds, {
      module: "SYSTEM",
      type: "SUCCESS",
      priority: "HIGH",
      title: "Project completed",
      body: `“${p.projectName}” has been marked complete.`,
      url: `/admin/projects/${p.projectId}`,
      entityType: "Project",
      entityId: p.projectId,
      actorId: p.actorId ?? null,
    });
  },
};
