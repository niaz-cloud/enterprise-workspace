import type {
  Job,
  Application,
  Department,
  ApplicationStatusHistory,
  CandidateNote,
  Interview,
  InterviewParticipant,
  Attachment,
  User,
} from "@/generated/prisma/client";

export type AuthorUser = Pick<User, "id" | "name" | "email">;

export type JobListItem = Job & {
  department: Department | null;
  _count: { applications: number };
};

export type JobDetail = Job & { department: Department | null };

/** Serializable job summary for public listing cards. */
export type PublicJobSummary = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  location: string;
  employmentType: string;
  experienceLevel: string;
  workMode: string;
  technologyStack: string[];
  description: string;
};

export type ApplicationListItem = Application & {
  job: Pick<Job, "id" | "title" | "slug">;
};

export type InterviewWithParticipants = Interview & {
  participants: (InterviewParticipant & { user: AuthorUser | null })[];
};

export type ApplicationDetail = Application & {
  job: Pick<Job, "id" | "title" | "slug">;
  notes: (CandidateNote & { author: AuthorUser | null })[];
  statusHistory: (ApplicationStatusHistory & { changedBy: AuthorUser | null })[];
  interviews: InterviewWithParticipants[];
  attachments: Attachment[];
};

export type CareerDashboardMetrics = {
  openJobs: number;
  publishedJobs: number;
  totalApplications: number;
  interviewScheduled: number;
  offers: number;
  hired: number;
  rejected: number;
  pendingReview: number;
};

export type ApplicationSubmissionMeta = {
  ipAddress?: string | null;
};
