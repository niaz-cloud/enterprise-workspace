"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarCheck2, Video, ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";

const steps = [
  { label: "Pick a slot", detail: "30 minutes, your time zone" },
  { label: "Confirm details", detail: "Share your project context" },
  { label: "We call you", detail: "Video call with a senior engineer" },
];

export function DiscoveryCallCta() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Schedule a Discovery Call
          </span>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            30 minutes to scope your next sprint
          </h2>
          <p className="mt-4 text-balance leading-relaxed text-muted-foreground">
            No sales script — you&apos;ll speak directly with a senior
            engineer about your product, your constraints, and whether we&apos;re
            actually the right fit.
          </p>
          <Button
            size="lg"
            render={<Link href="#contact-form" />}
            nativeButton={false}
            className="group mt-7 h-12 px-6 text-[0.95rem]"
          >
            Book Consultation
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center gap-2.5 border-b border-border pb-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarCheck2 className="size-4.5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Discovery Call
              </p>
              <p className="text-xs text-muted-foreground">30 min · Video call</p>
            </div>
            <Video className="ml-auto size-4 text-muted-foreground" />
          </div>
          <ol className="mt-4 space-y-3">
            {steps.map((step, i) => (
              <li key={step.label} className="flex items-center gap-3 rounded-lg bg-secondary/60 p-3">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{step.label}</p>
                  <p className="text-xs text-muted-foreground">{step.detail}</p>
                </div>
                <Check className="size-4 shrink-0 text-success" />
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}
