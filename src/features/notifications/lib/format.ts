import type {
  NotificationType,
  NotificationPriority,
} from "@/features/notifications/types";

/** Compact relative time, e.g. "just now", "5m", "3h", "2d", or a date. */
export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Tailwind classes for the small dot/accent by notification type. */
export const TYPE_ACCENT: Record<NotificationType, string> = {
  SUCCESS: "bg-emerald-500",
  WARNING: "bg-amber-500",
  ERROR: "bg-red-500",
  INFO: "bg-blue-500",
};

export const TYPE_TEXT: Record<NotificationType, string> = {
  SUCCESS: "text-emerald-600 dark:text-emerald-400",
  WARNING: "text-amber-600 dark:text-amber-400",
  ERROR: "text-red-600 dark:text-red-400",
  INFO: "text-blue-600 dark:text-blue-400",
};

/** Badge classes for priority. */
export const PRIORITY_BADGE: Record<NotificationPriority, string> = {
  LOW: "bg-muted text-muted-foreground",
  MEDIUM: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  HIGH: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  CRITICAL: "bg-red-500/10 text-red-600 dark:text-red-400",
};
