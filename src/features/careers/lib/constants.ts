import type {
  ApplicationStatus,
  EmploymentType,
  ExperienceLevel,
  WorkMode,
  InterviewType,
} from "@/generated/prisma/client";
import { STATUS_TONE_CLASS } from "@/lib/status-tone";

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

/**
 * Pipeline-stage colour, by meaning rather than one-hue-per-stage: brand for
 * "just arrived," information for "in progress," warning for "pending a
 * decision — needs follow-up," success/destructive only for true terminal
 * outcomes. Categorical hues (violet, sky, etc.) are reserved for charts.
 */
export const APPLICATION_STATUS_STYLES: Record<
  ApplicationStatusValue | "ARCHIVED",
  string
> = {
  APPLIED: STATUS_TONE_CLASS.brand,
  HR_SCREENING: STATUS_TONE_CLASS.information,
  TECHNICAL_TEST: STATUS_TONE_CLASS.information,
  INTERVIEW_SCHEDULED: STATUS_TONE_CLASS.information,
  INTERVIEW_COMPLETED: STATUS_TONE_CLASS.information,
  OFFER_SENT: STATUS_TONE_CLASS.warning,
  HIRED: STATUS_TONE_CLASS.success,
  REJECTED: STATUS_TONE_CLASS.destructive,
  WITHDRAWN: STATUS_TONE_CLASS.neutral,
  ARCHIVED: STATUS_TONE_CLASS.neutral,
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
