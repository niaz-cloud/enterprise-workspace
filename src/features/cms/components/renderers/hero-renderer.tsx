"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, PlayCircle, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { str, list, type Content } from "@/features/cms/lib/content";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: EASE_OUT },
  }),
};

export function HeroRenderer({ content }: { content: Content }) {
  const badge = str(content, "badge");
  const title = str(content, "title");
  const description = str(content, "description");
  const primaryLabel = str(content, "primaryLabel");
  const primaryHref = str(content, "primaryHref", "/contact");
  const secondaryLabel = str(content, "secondaryLabel");
  const secondaryHref = str(content, "secondaryHref", "/");
  const checks = list(content, "checks");

  return (
    <section className="relative overflow-hidden bg-section text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute -top-32 left-1/4 size-[32rem] rounded-full opacity-10 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute -right-20 top-40 size-[26rem] rounded-full opacity-[0.08] blur-3xl"
        style={{ background: "radial-gradient(circle, var(--success) 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-16 px-6 pb-24 pt-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-32 lg:pt-28">
        <div className="lg:col-span-7">
          {badge && (
            <motion.div
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-foreground/70"
            >
              <span className="size-1.5 rounded-full bg-success" />
              {badge}
            </motion.div>
          )}

          <motion.h1
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-6 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
          >
            {title}
          </motion.h1>

          {description && (
            <motion.p
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-muted-foreground"
            >
              {description}
            </motion.p>
          )}

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            {primaryLabel && (
              <Button
                size="lg"
                render={<Link href={primaryHref} />}
                nativeButton={false}
                className="group h-12 px-6 text-[0.95rem]"
              >
                {primaryLabel}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            )}
            {secondaryLabel && (
              <Button
                size="lg"
                variant="outline"
                render={<Link href={secondaryHref} />}
                nativeButton={false}
                className="h-12 px-6 text-[0.95rem]"
              >
                <PlayCircle className="size-4" />
                {secondaryLabel}
              </Button>
            )}
          </motion.div>

          {checks.length > 0 && (
            <motion.ul
              custom={4}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-10 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2.5"
            >
              {checks.map((check) => (
                <li key={check} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                  {check}
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        <div className="relative lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE_OUT }}
            className="relative mx-auto mt-4 w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl shadow-black/5"
          >
            <div className="flex items-center gap-1.5 pb-4">
              <span className="size-2.5 rounded-full bg-destructive/60" />
              <span className="size-2.5 rounded-full bg-[oklch(0.75_0.15_80)]" />
              <span className="size-2.5 rounded-full bg-success/70" />
              <span className="ml-3 text-xs text-muted-foreground">delivery-pipeline.yml</span>
            </div>
            <div className="space-y-3">
              {[
                { label: "Sprint velocity", value: 94, tone: "primary" },
                { label: "Test coverage", value: 88, tone: "success" },
                { label: "Uptime SLA", value: 99, tone: "primary" },
              ].map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + i * 0.12 }}
                  className="rounded-lg border border-border bg-secondary/50 p-3"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{row.label}</span>
                    <span className="font-mono text-foreground/80">{row.value}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.value}%` }}
                      transition={{ duration: 1, delay: 0.8 + i * 0.12, ease: "easeOut" }}
                      className={row.tone === "success" ? "h-full bg-success" : "h-full bg-primary"}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-success/10 px-3 py-2.5 text-xs text-success">
              <span className="font-medium">All checks passed</span>
              <CheckCircle2 className="size-4" />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-6 -left-6 hidden rounded-xl border border-border bg-card px-4 py-3 text-xs shadow-lg sm:block"
          >
            <div className="font-semibold text-foreground">4h response time</div>
            <div className="text-muted-foreground">Avg. client query</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
