import { cn } from "@/lib/utils";
import {
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_BADGE,
  PRIORITY_BADGE,
  PRIORITY_SHORT_LABEL,
  TASK_PRIORITY_LABEL,
  CLIENT_STATUS_LABEL,
} from "@/features/projects/lib/constants";
import { STATUS_TONE_CLASS, type StatusTone } from "@/lib/status-tone";
import type { ProjectStatus, TaskPriority, ProjectPriority, ClientStatus } from "@/features/projects/types";

const base = "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={cn(base, PROJECT_STATUS_BADGE[status])}>{PROJECT_STATUS_LABEL[status]}</span>;
}

/** Priority badge always pairs colour with the full label; short=true adds the L/M/H/C form for tight columns. */
export function PriorityBadge({ priority, short = false }: { priority: TaskPriority | ProjectPriority; short?: boolean }) {
  return (
    <span className={cn(base, "gap-1", PRIORITY_BADGE[priority])}>
      {short && <span aria-hidden="true" className="font-semibold">{PRIORITY_SHORT_LABEL[priority]}</span>}
      {TASK_PRIORITY_LABEL[priority]}
    </span>
  );
}

const CLIENT_STATUS_TONE: Record<ClientStatus, StatusTone> = {
  PROSPECT: "information",
  ACTIVE: "success",
  INACTIVE: "neutral",
  ARCHIVED: "neutral",
};

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  return <span className={cn(base, STATUS_TONE_CLASS[CLIENT_STATUS_TONE[status]])}>{CLIENT_STATUS_LABEL[status]}</span>;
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
