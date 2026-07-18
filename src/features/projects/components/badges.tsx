import { cn } from "@/lib/utils";
import {
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_BADGE,
  PRIORITY_BADGE,
  TASK_PRIORITY_LABEL,
  CLIENT_STATUS_LABEL,
} from "@/features/projects/lib/constants";
import type { ProjectStatus, TaskPriority, ProjectPriority, ClientStatus } from "@/features/projects/types";

const base = "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={cn(base, PROJECT_STATUS_BADGE[status])}>{PROJECT_STATUS_LABEL[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority | ProjectPriority }) {
  return <span className={cn(base, PRIORITY_BADGE[priority])}>{TASK_PRIORITY_LABEL[priority]}</span>;
}

const CLIENT_TONE: Record<ClientStatus, string> = {
  PROSPECT: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  INACTIVE: "bg-muted text-muted-foreground",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  return <span className={cn(base, CLIENT_TONE[status])}>{CLIENT_STATUS_LABEL[status]}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-full min-w-16 max-w-32 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">{value}%</span>
    </span>
  );
}
