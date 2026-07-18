import { cn } from "@/lib/utils";
import {
  APPLICATION_STATUS_STYLES,
  applicationStatusLabel,
  type ApplicationStatusValue,
} from "@/features/careers/lib/constants";

export function ApplicationStatusBadge({
  status,
  archived = false,
  className,
}: {
  status: string;
  archived?: boolean;
  className?: string;
}) {
  const key = (archived ? "ARCHIVED" : status) as ApplicationStatusValue | "ARCHIVED";
  const style = APPLICATION_STATUS_STYLES[key] ?? APPLICATION_STATUS_STYLES.APPLIED;
  const label = archived ? "Archived" : applicationStatusLabel(status);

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
