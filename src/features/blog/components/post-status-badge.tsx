import { cn } from "@/lib/utils";
import type { BlogStatus } from "@/features/blog/types";

const STYLES: Record<BlogStatus, string> = {
  PUBLISHED: "bg-success/10 text-success",
  SCHEDULED: "bg-primary/10 text-primary",
  DRAFT: "bg-muted text-muted-foreground",
  ARCHIVED: "bg-destructive/10 text-destructive",
};

const LABELS: Record<BlogStatus, string> = {
  PUBLISHED: "Published",
  SCHEDULED: "Scheduled",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export function PostStatusBadge({ status }: { status: BlogStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", STYLES[status])}>
      {LABELS[status]}
    </span>
  );
}
