import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import { CountUp, type FormatKind } from "@/features/analytics/components/count-up";
import type { Kpi } from "@/features/analytics/types";

function TrendBadge({ kpi }: { kpi: Kpi }) {
  if (kpi.trendPct === null && kpi.direction === "up") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
        New
      </span>
    );
  }
  if (kpi.trendPct === null) return null;

  const Icon = kpi.direction === "up" ? ArrowUpRight : kpi.direction === "down" ? ArrowDownRight : Minus;
  const tone =
    kpi.direction === "up"
      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : kpi.direction === "down"
        ? "bg-red-500/10 text-red-600 dark:text-red-400"
        : "bg-muted text-muted-foreground";

  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium", tone)}>
      <Icon className="size-3" />
      {Math.abs(kpi.trendPct)}%
    </span>
  );
}

/**
 * KPI card. A Server Component — it renders the icon itself and delegates the
 * animated number to the client <CountUp>, so no function props (icons or
 * formatters) ever cross the server→client boundary.
 */
export function KpiCard({
  icon: Icon,
  label,
  kpi,
  format,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  kpi: Kpi;
  format?: FormatKind;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" strokeWidth={1.75} />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="font-heading text-3xl font-semibold tracking-tight text-foreground">
          <CountUp value={kpi.value} format={format} />
        </div>
        <TrendBadge kpi={kpi} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{hint ?? "vs. previous period"}</p>
    </div>
  );
}

/** Convenience wrapper for a metric without a trend (most module KPIs). */
export function Metric({
  icon,
  label,
  value,
  format,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  format?: FormatKind;
  hint?: string;
}) {
  return <KpiCard icon={icon} label={label} kpi={{ value, trendPct: null, direction: "flat" }} format={format} hint={hint} />;
}
