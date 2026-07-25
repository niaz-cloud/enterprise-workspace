"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/ui/section-heading";
import { hiringProcess } from "@/lib/careers-data";

export function HiringProcess() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Hiring Process"
          title="What to expect, start to offer"
          description="Six stages, roughly two to three weeks — we'll tell you where you stand after every one."
        />

        <ol className="relative mt-16 space-y-8">
          <div
            className="absolute left-5 top-2 bottom-2 w-px bg-border"
            aria-hidden="true"
          />
          {hiringProcess.map((step, i) => (
            <motion.li
              key={step.stage}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="relative flex gap-5"
            >
              <div className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
                <step.icon className="size-4.5" strokeWidth={1.75} />
              </div>
              <div className="flex-1 rounded-xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-semibold text-foreground">
                    {step.stage}
                  </h3>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {step.duration}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
