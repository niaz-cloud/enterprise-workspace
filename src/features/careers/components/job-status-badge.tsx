import { cn } from "@/lib/utils";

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
      ? "bg-success/10 text-success"
      : label === "Draft"
        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
        : label === "Closed"
          ? "bg-destructive/10 text-destructive"
          : "bg-muted text-muted-foreground";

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
