"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { coreValues } from "@/lib/about-data";

export type ValueItem = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function CoreValues({
  eyebrow = "Core Values",
  title = "What governs how we work",
  description = "Not a poster on the wall — the standards every engagement, every engineer, and every code review is held to.",
  items = coreValues,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: readonly ValueItem[];
}) {
  return (
    <section className="border-t border-border bg-section py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((value, i) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <value.icon className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
