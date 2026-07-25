"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { str, type Content } from "@/features/cms/lib/content";
import { deliveryProcess } from "@/lib/services-data";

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
  const reduceMotion = useReducedMotion();
  const badge = str(content, "badge");
  const title = str(content, "title");
  const description = str(content, "description");
  const primaryLabel = str(content, "primaryLabel");
  const primaryHref = str(content, "primaryHref", "/contact");
  const secondaryLabel = str(content, "secondaryLabel");
  const secondaryHref = str(content, "secondaryHref", "/");

  return (
    <section className="relative overflow-hidden bg-section text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute -top-32 left-1/4 size-[26rem] rounded-full opacity-[0.05] blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-16 px-5 pb-20 pt-20 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-28 lg:pt-28">
        <div className="lg:col-span-7">
          {badge && (
            <motion.div
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              {badge}
            </motion.div>
          )}

          <motion.h1
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-6 max-w-2xl text-balance text-display font-bold leading-[1.05] tracking-tight"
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
            className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center"
          >
            {primaryLabel && (
              <Button size="lg" render={<Link href={primaryHref} />} nativeButton={false} className="group">
                {primaryLabel}
                <ArrowRight className="size-4 transition-transform duration-[var(--duration-hover)] group-hover:translate-x-0.5" />
              </Button>
            )}
            {secondaryLabel && (
              <Link
                href={secondaryHref}
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-foreground"
              >
                {secondaryLabel}
                <ArrowRight className="size-3.5 transition-transform duration-[var(--duration-hover)] group-hover:translate-x-0.5" />
              </Link>
            )}
          </motion.div>

          <motion.p
            custom={4}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-8 text-xs text-muted-foreground"
          >
            Response within 24 hours for new inquiries.
          </motion.p>
        </div>

        {/* The Delivery Signal — the same stage-path grammar used across the
            site, shown here as a compact preview of the full process below. */}
        <div className="relative lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0.3 : 0.8, delay: 0.3, ease: EASE_OUT }}
            className="relative mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6"
          >
            <span className="text-xs font-medium text-muted-foreground">Delivery signal</span>
            <ol className="relative mt-5 space-y-5 border-l border-border pl-5">
              {deliveryProcess.map((stage, i) => (
                <motion.li
                  key={stage.title}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reduceMotion ? 0.2 : 0.45, delay: reduceMotion ? 0 : 0.5 + i * 0.1 }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={
                      i === 0
                        ? "absolute -left-[23px] top-0.5 size-3 rounded-full border-2 border-background bg-primary"
                        : "absolute -left-[21px] top-1 size-2 rounded-full bg-border"
                    }
                  />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-0.5 text-sm font-medium text-foreground">{stage.title}</p>
                </motion.li>
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
