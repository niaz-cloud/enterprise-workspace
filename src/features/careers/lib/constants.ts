import type {
  ApplicationStatus,
  EmploymentType,
  ExperienceLevel,
  WorkMode,
  InterviewType,
} from "@/generated/prisma/client";

/* -------------------------------------------------------------------------- */
/*  Application status                                                          */
/* -------------------------------------------------------------------------- */

export const APPLICATION_STATUS = {
  APPLIED: "APPLIED",
  HR_SCREENING: "HR_SCREENING",
  TECHNICAL_TEST: "TECHNICAL_TEST",
  INTERVIEW_SCHEDULED: "INTERVIEW_SCHEDULED",
  INTERVIEW_COMPLETED: "INTERVIEW_COMPLETED",
  OFFER_SENT: "OFFER_SENT",
  HIRED: "HIRED",
  REJECTED: "REJECTED",
  WITHDRAWN: "WITHDRAWN",
} as const satisfies Record<string, ApplicationStatus>;

export type ApplicationStatusValue =
  (typeof APPLICATION_STATUS)[keyof typeof APPLICATION_STATUS];

export const APPLICATION_STATUS_ORDER: ApplicationStatusValue[] = [
  "APPLIED",
  "HR_SCREENING",
  "TECHNICAL_TEST",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "OFFER_SENT",
  "HIRED",
  "REJECTED",
  "WITHDRAWN",
];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatusValue, string> = {
  APPLIED: "Applied",
  HR_SCREENING: "HR Screening",
  TECHNICAL_TEST: "Technical Test",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  INTERVIEW_COMPLETED: "Interview Completed",
  OFFER_SENT: "Offer Sent",
  HIRED: "Hired",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const APPLICATION_STATUS_STYLES: Record<
  ApplicationStatusValue | "ARCHIVED",
  string
> = {
  APPLIED: "bg-primary/10 text-primary",
  HR_SCREENING: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  TECHNICAL_TEST: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  INTERVIEW_SCHEDULED: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  INTERVIEW_COMPLETED: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  OFFER_SENT: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  HIRED: "bg-success/10 text-success",
  REJECTED: "bg-destructive/10 text-destructive",
  WITHDRAWN: "bg-muted text-muted-foreground",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export function applicationStatusLabel(status: string): string {
  return APPLICATION_STATUS_LABELS[status as ApplicationStatusValue] ?? status;
}

/* -------------------------------------------------------------------------- */
/*  Job enums                                                                  */
/* -------------------------------------------------------------------------- */

export const EMPLOYMENT_TYPE = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACT: "CONTRACT",
  INTERNSHIP: "INTERNSHIP",
} as const satisfies Record<string, EmploymentType>;
export type EmploymentTypeValue = (typeof EMPLOYMENT_TYPE)[keyof typeof EMPLOYMENT_TYPE];

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentTypeValue, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};
export const EMPLOYMENT_TYPE_ORDER = Object.keys(
  EMPLOYMENT_TYPE_LABELS
) as EmploymentTypeValue[];

export const EXPERIENCE_LEVEL = {
  ENTRY: "ENTRY",
  JUNIOR: "JUNIOR",
  MID: "MID",
  SENIOR: "SENIOR",
  LEAD: "LEAD",
} as const satisfies Record<string, ExperienceLevel>;
export type ExperienceLevelValue = (typeof EXPERIENCE_LEVEL)[keyof typeof EXPERIENCE_LEVEL];

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevelValue, string> = {
  ENTRY: "Entry-Level",
  JUNIOR: "Junior",
  MID: "Mid-Level",
  SENIOR: "Senior",
  LEAD: "Leadership",
};
export const EXPERIENCE_LEVEL_ORDER = Object.keys(
  EXPERIENCE_LEVEL_LABELS
) as ExperienceLevelValue[];

export const WORK_MODE = {
  ONSITE: "ONSITE",
  HYBRID: "HYBRID",
  REMOTE: "REMOTE",
} as const satisfies Record<string, WorkMode>;
export type WorkModeValue = (typeof WORK_MODE)[keyof typeof WORK_MODE];

export const WORK_MODE_LABELS: Record<WorkModeValue, string> = {
  ONSITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};
export const WORK_MODE_ORDER = Object.keys(WORK_MODE_LABELS) as WorkModeValue[];

export const INTERVIEW_TYPE = {
  PHONE_SCREEN: "PHONE_SCREEN",
  TECHNICAL: "TECHNICAL",
  SYSTEM_DESIGN: "SYSTEM_DESIGN",
  CULTURE: "CULTURE",
  FINAL: "FINAL",
} as const satisfies Record<string, InterviewType>;
export type InterviewTypeValue = (typeof INTERVIEW_TYPE)[keyof typeof INTERVIEW_TYPE];

export const INTERVIEW_TYPE_LABELS: Record<InterviewTypeValue, string> = {
  PHONE_SCREEN: "Phone Screen",
  TECHNICAL: "Technical",
  SYSTEM_DESIGN: "System Design",
  CULTURE: "Culture Fit",
  FINAL: "Final",
};
export const INTERVIEW_TYPE_ORDER = Object.keys(
  INTERVIEW_TYPE_LABELS
) as InterviewTypeValue[];

export function labelEnum<T extends string>(
  labels: Record<T, string>,
  value: string
): string {
  return labels[value as T] ?? value;
}

/* -------------------------------------------------------------------------- */
/*  Resume upload + list defaults                                              */
/* -------------------------------------------------------------------------- */

export const RESUME_ALLOWED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const RESUME_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const JOB_PAGE_SIZE_DEFAULT = 10;
export const JOB_PAGE_SIZE_MAX = 50;
export const APPLICATION_PAGE_SIZE_DEFAULT = 10;
export const APPLICATION_PAGE_SIZE_MAX = 50;

export type JobSortField = "createdAt" | "title";
export type ApplicationSortField = "createdAt" | "lastName" | "status";
