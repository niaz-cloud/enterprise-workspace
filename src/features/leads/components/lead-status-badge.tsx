import { cn } from "@/lib/utils";
import {
  LEAD_STATUS_STYLES,
  leadStatusLabel,
  type LeadStatusValue,
} from "@/features/leads/lib/constants";

export function LeadStatusBadge({
  status,
  archived = false,
  className,
}: {
  status: string;
  archived?: boolean;
  className?: string;
}) {
  const key = (archived ? "ARCHIVED" : status) as LeadStatusValue | "ARCHIVED";
  const style = LEAD_STATUS_STYLES[key] ?? LEAD_STATUS_STYLES.NEW;
  const label = archived ? "Archived" : leadStatusLabel(status);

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
