import type {
  NotificationType,
  NotificationPriority,
} from "@/features/notifications/types";
import { STATUS_TONE_CLASS, STATUS_TONE_DOT_CLASS } from "@/lib/status-tone";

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

/** Semantic dot/accent by notification type — token-driven, no raw Tailwind hues. */
export const TYPE_ACCENT: Record<NotificationType, string> = {
  SUCCESS: STATUS_TONE_DOT_CLASS.success,
  WARNING: STATUS_TONE_DOT_CLASS.warning,
  ERROR: STATUS_TONE_DOT_CLASS.destructive,
  INFO: STATUS_TONE_DOT_CLASS.information,
};

export const TYPE_TEXT: Record<NotificationType, string> = {
  SUCCESS: "text-success",
  WARNING: "text-warning",
  ERROR: "text-destructive",
  INFO: "text-information",
};

/** Badge classes for priority. */
export const PRIORITY_BADGE: Record<NotificationPriority, string> = {
  LOW: STATUS_TONE_CLASS.neutral,
  MEDIUM: STATUS_TONE_CLASS.information,
  HIGH: STATUS_TONE_CLASS.warning,
  CRITICAL: STATUS_TONE_CLASS.destructive,
};
