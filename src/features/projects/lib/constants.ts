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
import { STATUS_TONE_CLASS, STATUS_TONE_DOT_CLASS, type StatusTone } from "@/lib/status-tone";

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

/** Semantic tone per priority — drives both the dot and the badge below. */
export const PRIORITY_TONE: Record<TaskPriority, StatusTone> = {
  LOW: "neutral",
  MEDIUM: "information",
  HIGH: "warning",
  CRITICAL: "destructive",
};

/** One-letter short label so priority reads without colour (WCAG — never colour-only). */
export const PRIORITY_SHORT_LABEL: Record<TaskPriority, string> = {
  LOW: "L",
  MEDIUM: "M",
  HIGH: "H",
  CRITICAL: "C",
};

/** Solid-fill classes for priority accents (left border / Kanban dot). */
export const PRIORITY_ACCENT: Record<TaskPriority, string> = {
  LOW: STATUS_TONE_DOT_CLASS[PRIORITY_TONE.LOW],
  MEDIUM: STATUS_TONE_DOT_CLASS[PRIORITY_TONE.MEDIUM],
  HIGH: STATUS_TONE_DOT_CLASS[PRIORITY_TONE.HIGH],
  CRITICAL: STATUS_TONE_DOT_CLASS[PRIORITY_TONE.CRITICAL],
};

export const PRIORITY_BADGE: Record<TaskPriority, string> = {
  LOW: STATUS_TONE_CLASS[PRIORITY_TONE.LOW],
  MEDIUM: STATUS_TONE_CLASS[PRIORITY_TONE.MEDIUM],
  HIGH: STATUS_TONE_CLASS[PRIORITY_TONE.HIGH],
  CRITICAL: STATUS_TONE_CLASS[PRIORITY_TONE.CRITICAL],
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  ARCHIVED: "Archived",
};

export const PROJECT_STATUS_TONE: Record<ProjectStatus, StatusTone> = {
  PLANNING: "information",
  ACTIVE: "success",
  ON_HOLD: "warning",
  COMPLETED: "brand",
  CANCELLED: "destructive",
  ARCHIVED: "neutral",
};

export const PROJECT_STATUS_BADGE: Record<ProjectStatus, string> = {
  PLANNING: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.PLANNING],
  ACTIVE: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.ACTIVE],
  ON_HOLD: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.ON_HOLD],
  COMPLETED: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.COMPLETED],
  CANCELLED: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.CANCELLED],
  ARCHIVED: STATUS_TONE_CLASS[PROJECT_STATUS_TONE.ARCHIVED],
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
