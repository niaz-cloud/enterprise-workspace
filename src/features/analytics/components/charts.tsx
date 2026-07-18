"use client";

import { useId } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/features/analytics/lib/format";
import type { NameValue, SeriesPoint, StackedPoint } from "@/features/analytics/types";

/** Categorical palette — the theme's chart tokens (auto-adapt to dark mode). */
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const GRID = "var(--border)";
const TICK = { fontSize: 11, fill: "var(--muted-foreground)" };

type TooltipEntry = { name?: string; value?: number | string; color?: string; fill?: string };

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      {label !== undefined && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2 rounded-full" style={{ backgroundColor: p.color ?? p.fill }} />
          {p.name}: <span className="font-medium text-foreground">{typeof p.value === "number" ? formatNumber(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

const legendStyle = { fontSize: 12 } as const;

/* ------------------------------- Area -------------------------------- */
export function AreaTrend({
  data,
  name = "Value",
  colorIndex = 0,
  height = 240,
}: {
  data: SeriesPoint[];
  name?: string;
  colorIndex?: number;
  height?: number;
}) {
  const id = useId().replace(/:/g, "");
  const color = CHART_COLORS[colorIndex % CHART_COLORS.length];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.28} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={false} minTickGap={20} />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={34} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID }} />
        <Area type="monotone" dataKey="value" name={name} stroke={color} strokeWidth={2} fill={`url(#${id})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ------------------------------- Line -------------------------------- */
export function TrendLine({
  data,
  name = "Value",
  colorIndex = 2,
  height = 240,
}: {
  data: SeriesPoint[];
  name?: string;
  colorIndex?: number;
  height?: number;
}) {
  const color = CHART_COLORS[colorIndex % CHART_COLORS.length];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={false} minTickGap={20} />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={34} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID }} />
        <Line type="monotone" dataKey="value" name={name} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* -------------------------------- Bar -------------------------------- */
export function BarSeries({
  data,
  name = "Value",
  colorIndex = 0,
  height = 240,
  horizontal = false,
}: {
  data: (SeriesPoint | NameValue)[];
  name?: string;
  colorIndex?: number;
  height?: number;
  horizontal?: boolean;
}) {
  const rows = data.map((d) => ({ label: "label" in d ? d.label : d.name, value: d.value }));
  const color = CHART_COLORS[colorIndex % CHART_COLORS.length];

  if (horizontal) {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={TICK} tickLine={false} axisLine={false} width={110} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
          <Bar dataKey="value" name={name} fill={color} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={false} minTickGap={8} />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={34} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
        <Bar dataKey="value" name={name} fill={color} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* --------------------------- Stacked bars ---------------------------- */
export function StackedBars({
  data,
  series,
  height = 240,
}: {
  data: StackedPoint[];
  series: { key: string; name: string; colorIndex: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={false} />
        <YAxis tick={TICK} tickLine={false} axisLine={false} width={34} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
        <Legend wrapperStyle={legendStyle} />
        {series.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            stackId="a"
            fill={CHART_COLORS[s.colorIndex % CHART_COLORS.length]}
            radius={2}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ---------------------------- Donut / Pie ---------------------------- */
export function DonutChart({
  data,
  height = 240,
  donut = true,
}: {
  data: NameValue[];
  height?: number;
  donut?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={donut ? 55 : 0}
          outerRadius={82}
          paddingAngle={2}
          stroke="var(--card)"
          strokeWidth={2}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={legendStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* ----------------------- Funnel (CSS, robust) ------------------------ */
export function FunnelBars({ data }: { data: NameValue[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const first = data[0]?.value || 0;
  return (
    <div className="space-y-2">
      {data.map((stage, i) => {
        const width = Math.max((stage.value / max) * 100, stage.value > 0 ? 4 : 0);
        const conv = first > 0 ? Math.round((stage.value / first) * 100) : 0;
        return (
          <div key={stage.name} className="flex items-center gap-3">
            <span className="w-36 shrink-0 truncate text-xs text-muted-foreground">{stage.name.replace(/_/g, " ")}</span>
            <div className="relative h-7 flex-1 overflow-hidden rounded-md bg-muted">
              <div
                className="flex h-full items-center rounded-md px-2 text-[11px] font-medium text-white transition-all"
                style={{ width: `${width}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
              >
                {stage.value}
              </div>
            </div>
            <span className="w-10 shrink-0 text-right text-[11px] text-muted-foreground">{conv}%</span>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------- Heatmap (hours) -------------------------- */
export function HourHeatmap({ data }: { data: SeriesPoint[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="grid grid-cols-12 gap-1">
      {data.map((cell) => {
        const intensity = cell.value / max;
        return (
          <div
            key={cell.label}
            title={`${cell.label} — ${cell.value} events`}
            className="flex aspect-square items-center justify-center rounded text-[9px] text-foreground/70"
            style={{
              backgroundColor: cell.value === 0 ? "var(--muted)" : "var(--chart-1)",
              opacity: cell.value === 0 ? 0.4 : 0.25 + intensity * 0.75,
            }}
          >
            {cell.label.slice(0, 2)}
          </div>
        );
      })}
    </div>
  );
}

/** Compact horizontal ranking list (name + value bar). */
export function RankingList({ data, unit }: { data: NameValue[]; unit?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  if (data.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data yet.</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d, i) => (
        <li key={`${d.name}-${i}`} className="flex items-center gap-3 text-sm">
          <span className="w-32 shrink-0 truncate text-foreground">{d.name}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className={cn("block h-full rounded-full")}
              style={{ width: `${(d.value / max) * 100}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
            />
          </span>
          <span className="w-14 shrink-0 text-right text-xs text-muted-foreground">
            {formatNumber(d.value)}
            {unit ? ` ${unit}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}
