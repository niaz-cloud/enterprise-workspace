"use client";

import { motion } from "framer-motion";
import { Clock, Timer, Languages, Globe2 } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { businessInfo } from "@/lib/contact-data";

const cards = [
  { icon: Clock, label: "Working Hours", value: businessInfo.workingHours },
  { icon: Timer, label: "Response Time", value: businessInfo.responseTime },
  { icon: Languages, label: "Languages", value: businessInfo.languages.join(", ") },
  {
    icon: Globe2,
    label: "Time Zone Overlap",
    value: businessInfo.timezoneOverlap.join(", "),
  },
];

export function BusinessInfo() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Business Information" title="Practical details before you reach out" />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-border bg-card p-6 text-center"
            >
              <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <card.icon className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-foreground">
                {card.label}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{card.value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
