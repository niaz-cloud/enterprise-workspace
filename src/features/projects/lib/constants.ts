import type {
  TaskStatus,
  TaskPriority,
  ProjectStatus,
  ProjectPriority,
  ClientStatus,
  SprintStatus,
  MilestoneStatus,
  ProjectMemberRole,
} from "@/generated/prisma/client";

/** Kanban columns in workflow order. */
export const BOARD_COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "BACKLOG", label: "Backlog" },
  { status: "TODO", label: "Todo" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "CODE_REVIEW", label: "Code Review" },
  { status: "QA", label: "QA" },
  { status: "DONE", label: "Done" },
];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  BACKLOG: "Backlog",
  TODO: "Todo",
  IN_PROGRESS: "In Progress",
  CODE_REVIEW: "Code Review",
  QA: "QA",
  DONE: "Done",
};

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

/** Tailwind classes for priority accents (left border / dot). */
export const PRIORITY_ACCENT: Record<TaskPriority, string> = {
  LOW: "bg-slate-400",
  MEDIUM: "bg-blue-500",
  HIGH: "bg-amber-500",
  CRITICAL: "bg-red-500",
};

export const PRIORITY_BADGE: Record<TaskPriority, string> = {
  LOW: "bg-muted text-muted-foreground",
  MEDIUM: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  HIGH: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  CRITICAL: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  ARCHIVED: "Archived",
};

export const PROJECT_STATUS_BADGE: Record<ProjectStatus, string> = {
  PLANNING: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  ON_HOLD: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  COMPLETED: "bg-primary/10 text-primary",
  CANCELLED: "bg-red-500/10 text-red-600 dark:text-red-400",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export const PROJECT_PRIORITY_LABEL: Record<ProjectPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const CLIENT_STATUS_LABEL: Record<ClientStatus, string> = {
  PROSPECT: "Prospect",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  ARCHIVED: "Archived",
};

export const SPRINT_STATUS_LABEL: Record<SprintStatus, string> = {
  PLANNED: "Planned",
  ACTIVE: "Active",
  COMPLETED: "Completed",
};

export const MILESTONE_STATUS_LABEL: Record<MilestoneStatus, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

export const MEMBER_ROLE_LABEL: Record<ProjectMemberRole, string> = {
  PROJECT_MANAGER: "Project Manager",
  TEAM_LEAD: "Team Lead",
  DEVELOPER: "Developer",
  QA: "QA Engineer",
  DESIGNER: "Designer",
  BUSINESS_ANALYST: "Business Analyst",
};
