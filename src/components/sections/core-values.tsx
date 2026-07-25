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
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />

        <div className="mt-14 divide-y divide-border border-y border-border">
          {items.map((value, i) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.06 }}
              className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-6"
            >
              <div className="flex items-center gap-3 sm:col-span-4">
                <span className="font-mono text-sm text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <value.icon className="size-4.5 text-primary" strokeWidth={1.75} />
                <h3 className="font-semibold text-foreground">{value.title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-8">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
