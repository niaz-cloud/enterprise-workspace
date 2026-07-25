"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { whyClientsChooseUs } from "@/lib/about-data";

export type DifferentiatorItem = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function WhyChooseUs({
  eyebrow = "Why Clients Choose Us",
  title = "What you get that a generic staffing vendor doesn't",
  items = whyClientsChooseUs,
}: {
  eyebrow?: string;
  title?: string;
  items?: readonly DifferentiatorItem[];
}) {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          align="left"
          className="mx-0"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2">
          {items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="flex gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="size-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
