"use client";

import { useEffect, useRef, useState } from "react";

import { formatNumber, formatBytes, formatCompact, formatPercent } from "@/features/analytics/lib/format";

export type FormatKind = "number" | "bytes" | "percent" | "compact";

const FORMATTERS: Record<FormatKind, (n: number) => string> = {
  number: formatNumber,
  bytes: formatBytes,
  percent: formatPercent,
  compact: formatCompact,
};

/**
 * Animated count-up. Receives only serializable props (a number + a format
 * kind) so it can be dropped into a Server Component without passing functions
 * across the RSC boundary. Respects reduced-motion.
 */
export function CountUp({
  value,
  format = "number",
  duration = 700,
}: {
  value: number;
  format?: FormatKind;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [value, duration]);

  return <>{FORMATTERS[format](display)}</>;
}
