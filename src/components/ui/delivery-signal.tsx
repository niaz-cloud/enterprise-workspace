"use client";

import { motion, useReducedMotion } from "framer-motion";

export type SignalStage = { title: string; description: string };

/**
 * The Delivery Signal — Midvoy's one reusable visual grammar for "stages
 * connected along a path": a line runs through connected nodes, and a single
 * cobalt→teal signal sweep travels it once on scroll-into-view (never
 * looping — this is the one place the two brand colours share a gradient,
 * reserved for exactly this "signal moving through delivery" moment).
 *
 * Used for the delivery process (Services, homepage) and case-study
 * development-process sections — the same component everywhere a sequence
 * of stages needs to read as one system, not a fresh decorative idea per page.
 */
export function DeliverySignal({ stages }: { stages: readonly SignalStage[] }) {
  const reduceMotion = useReducedMotion();
  const count = stages.length;

  return (
    <div>
      {/* Desktop — horizontal path */}
      <div className="hidden lg:block">
        <div className="relative h-px w-full bg-border">
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-brand-secondary"
            initial={{ width: "0%" }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: reduceMotion ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {stages.map((stage, i) => (
            <div key={stage.title} className="relative pr-8 pt-6 last:pr-0">
              <span
                aria-hidden="true"
                className="absolute -top-[7px] left-0 size-3.5 rounded-full border-2 border-background bg-primary"
              />
              <span className="font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1.5 font-semibold text-foreground">{stage.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile / tablet — vertical path */}
      <ol className="relative space-y-7 border-l border-border pl-6 lg:hidden">
        {stages.map((stage, i) => (
          <li key={stage.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[27px] top-0.5 size-3.5 rounded-full border-2 border-background bg-primary"
            />
            <span className="font-mono text-xs text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-1 font-semibold text-foreground">{stage.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {stage.description}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
