import type {
  Lead,
  LeadNote,
  LeadStatusHistory,
  ActivityLog,
  User,
} from "@/generated/prisma/client";

export type AssignableUser = Pick<User, "id" | "name" | "email">;

export type LeadListItem = Lead & {
  assignedUser: AssignableUser | null;
};

export type LeadNoteWithAuthor = LeadNote & { author: AssignableUser | null };

export type LeadStatusHistoryWithUser = LeadStatusHistory & {
  changedBy: AssignableUser | null;
};

export type LeadDetail = Lead & {
  assignedUser: AssignableUser | null;
  notes: LeadNoteWithAuthor[];
  statusHistory: LeadStatusHistoryWithUser[];
};

export type LeadActivity = ActivityLog & { user: AssignableUser | null };

export type DashboardMetrics = {
  total: number;
  newLeads: number;
  contacted: number;
  meetings: number;
  won: number;
  lost: number;
  conversionRate: number;
};

export type LeadSubmissionMeta = {
  ipAddress?: string | null;
};
