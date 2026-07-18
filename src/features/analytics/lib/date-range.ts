export type RangePreset = "today" | "yesterday" | "7d" | "30d" | "90d" | "year" | "custom";

export type DateRange = {
  from: Date;
  to: Date;
  preset: RangePreset;
  label: string;
  /** Number of whole days spanned (used to bucket trend windows). */
  days: number;
};

export const RANGE_PRESETS: { key: Exclude<RangePreset, "custom">; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "90d", label: "Last 90 days" },
  { key: "year", label: "This year" },
];

const PRESET_LABEL: Record<Exclude<RangePreset, "custom">, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  year: "This year",
};

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function daysBetween(from: Date, to: Date): number {
  return Math.max(1, Math.round((to.getTime() - from.getTime()) / 86_400_000));
}

/** Resolves URL params into a concrete date range (defaults to last 30 days). */
export function resolveRange(params: { preset?: string; from?: string; to?: string }): DateRange {
  const now = new Date();
  const preset = (params.preset ?? "30d") as RangePreset;

  if (preset === "custom" && params.from && params.to) {
    const from = startOfDay(new Date(params.from));
    const to = endOfDay(new Date(params.to));
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && from <= to) {
      return { from, to, preset: "custom", label: "Custom range", days: daysBetween(from, to) };
    }
  }

  switch (preset) {
    case "today": {
      const from = startOfDay(now);
      return { from, to: now, preset, label: PRESET_LABEL.today, days: 1 };
    }
    case "yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return { from: startOfDay(y), to: endOfDay(y), preset, label: PRESET_LABEL.yesterday, days: 1 };
    }
    case "7d":
    case "90d": {
      const n = preset === "7d" ? 7 : 90;
      const from = startOfDay(new Date(now.getTime() - (n - 1) * 86_400_000));
      return { from, to: now, preset, label: PRESET_LABEL[preset], days: n };
    }
    case "year": {
      const from = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      return { from, to: now, preset, label: PRESET_LABEL.year, days: daysBetween(from, now) };
    }
    case "30d":
    default: {
      const from = startOfDay(new Date(now.getTime() - 29 * 86_400_000));
      return { from, to: now, preset: "30d", label: PRESET_LABEL["30d"], days: 30 };
    }
  }
}

/** The equal-length window immediately preceding a range (for trend deltas). */
export function previousRange(range: DateRange): { from: Date; to: Date } {
  const span = range.to.getTime() - range.from.getTime();
  return { from: new Date(range.from.getTime() - span - 1), to: new Date(range.from.getTime() - 1) };
}

/** Percentage change with direction, guarding divide-by-zero. */
export function computeTrend(current: number, previous: number): {
  trendPct: number | null;
  direction: "up" | "down" | "flat";
} {
  if (previous === 0) {
    if (current === 0) return { trendPct: 0, direction: "flat" };
    return { trendPct: null, direction: "up" }; // new activity vs none — no meaningful %
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return { trendPct: pct, direction: pct > 0 ? "up" : pct < 0 ? "down" : "flat" };
}
