/** A headline metric with an optional period-over-period trend. */
export type Kpi = {
  value: number;
  trendPct: number | null;
  direction: "up" | "down" | "flat";
};

/** Single-series time/category point. */
export type SeriesPoint = { label: string; value: number };

/** Name/value pair for pie, donut, and ranking lists. */
export type NameValue = { name: string; value: number };

/** A stage in a funnel (ordered, monotonically non-increasing by nature). */
export type FunnelStage = { name: string; value: number };

/** Multi-series row keyed by series name (for stacked/grouped bars). */
export type StackedPoint = { label: string } & Record<string, number | string>;

export type ReportKey =
  | "executive"
  | "crm"
  | "ats"
  | "blog"
  | "cms"
  | "media"
  | "notifications"
  | "users";
