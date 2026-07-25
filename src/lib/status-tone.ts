/**
 * Single shared recipe for every status/priority pill in the app. Feature
 * modules map their own enum (ProjectStatus, TaskPriority, LeadStatus, …) to
 * one of these five tones instead of hand-rolling Tailwind colour classes —
 * see src/features/projects/lib/constants.ts for the reference usage.
 */
export type StatusTone = "success" | "warning" | "destructive" | "information" | "neutral" | "brand";

export const STATUS_TONE_CLASS: Record<StatusTone, string> = {
  success: "bg-success-surface text-success",
  warning: "bg-warning-surface text-warning",
  destructive: "bg-destructive-surface text-destructive",
  information: "bg-information-surface text-information",
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-primary/10 text-primary",
};

/** Solid-fill variant (icon dots, progress fills) — same tone, full saturation. */
export const STATUS_TONE_DOT_CLASS: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  information: "bg-information",
  neutral: "bg-muted-foreground",
  brand: "bg-primary",
};
