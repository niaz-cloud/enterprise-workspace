import type {
  Client,
  Project,
  Task,
  Sprint,
  Milestone,
  TimeEntry,
  ClientStatus,
  ProjectStatus,
  ProjectPriority,
  TaskStatus,
  TaskPriority,
  ProjectMemberRole,
} from "@/generated/prisma/client";

export type {
  Client,
  Project,
  ClientStatus,
  ProjectStatus,
  ProjectPriority,
  TaskStatus,
  TaskPriority,
  ProjectMemberRole,
};

export type ChecklistItem = { id: string; text: string; done: boolean };

export type UserRef = { id: string; name: string } | null;

export type ClientListItem = {
  id: string;
  companyName: string;
  industry: string | null;
  contactPerson: string | null;
  email: string | null;
  logoUrl: string | null;
  status: ClientStatus;
  isArchived: boolean;
  projectCount: number;
  createdAt: Date;
};

/** A published client shown in the public "Trusted by" homepage section. */
export type HomepageClient = {
  id: string;
  companyName: string;
  logoUrl: string | null;
  industry: string | null;
  country: string | null;
  website: string | null;
  shortDescription: string | null;
};

export type ProjectListItem = {
  id: string;
  name: string;
  clientName: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  manager: UserRef;
  endDate: Date | null;
  taskCount: number;
  memberCount: number;
  isArchived: boolean;
};

export type MemberView = {
  id: string;
  userId: string;
  name: string;
  role: ProjectMemberRole;
  openTasks: number;
};

export type MilestoneView = Milestone;
export type SprintView = Sprint & { taskCount: number };

export type ProjectDetail = Project & {
  client: { id: string; companyName: string; logoUrl: string | null };
  manager: UserRef;
  members: MemberView[];
  milestones: MilestoneView[];
  sprints: SprintView[];
  counts: { total: number; done: number; open: number; overdue: number };
};

export type TaskCard = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints: number | null;
  dueDate: Date | null;
  assignee: UserRef;
  labels: string[];
  boardOrder: number;
  commentCount: number;
  checklistDone: number;
  checklistTotal: number;
};

export type TaskCommentView = {
  id: string;
  body: string;
  authorName: string | null;
  createdAt: Date;
};

export type TaskDetail = Task & {
  assignee: UserRef;
  reporter: UserRef;
  comments: TaskCommentView[];
  checklist: ChecklistItem[];
};

export type TimeEntryView = TimeEntry & { userName: string; taskTitle: string | null };
