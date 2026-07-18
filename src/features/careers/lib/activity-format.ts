import { applicationStatusLabel } from "@/features/careers/lib/constants";

type StatusChangeMeta = { from?: string; to?: string };

export function describeCareerActivity(action: string, metadata: unknown): string {
  switch (action) {
    case "application.created":
      return "Application submitted";
    case "application.status_changed": {
      const m = (metadata ?? {}) as StatusChangeMeta;
      return m.from && m.to
        ? `Status changed from ${applicationStatusLabel(m.from)} to ${applicationStatusLabel(m.to)}`
        : "Status changed";
    }
    case "application.note_added":
      return "Internal note added";
    case "application.archived":
      return "Application archived";
    case "application.restored":
      return "Application restored";
    case "application.deleted":
      return "Application deleted";
    case "interview.scheduled":
      return "Interview scheduled";
    case "job.created":
      return "Job created";
    case "job.updated":
      return "Job updated";
    case "job.published":
      return "Job published";
    case "job.unpublished":
      return "Job unpublished";
    case "job.closed":
      return "Job closed";
    case "job.reopened":
      return "Job reopened";
    case "job.duplicated":
      return "Job duplicated";
    case "job.archived":
      return "Job archived";
    case "job.restored":
      return "Job restored";
    case "job.deleted":
      return "Job deleted";
    default:
      return action;
  }
}
