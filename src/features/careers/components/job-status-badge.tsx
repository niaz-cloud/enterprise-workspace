import { cn } from "@/lib/utils";
import { STATUS_TONE_CLASS } from "@/lib/status-tone";

type JobLike = { isPublished: boolean; isClosed: boolean; isArchived: boolean };

export function jobStatusLabel(job: JobLike): string {
  if (job.isArchived) return "Archived";
  if (job.isClosed) return "Closed";
  return job.isPublished ? "Published" : "Draft";
}

export function JobStatusBadge({
  job,
  className,
}: {
  job: JobLike;
  className?: string;
}) {
  const label = jobStatusLabel(job);
  const style =
    label === "Published"
      ? STATUS_TONE_CLASS.success
      : label === "Draft"
        ? STATUS_TONE_CLASS.warning
        : label === "Closed"
          ? STATUS_TONE_CLASS.destructive
          : STATUS_TONE_CLASS.neutral;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}
