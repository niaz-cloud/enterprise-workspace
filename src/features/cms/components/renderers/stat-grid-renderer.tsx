"use client";

import { motion } from "framer-motion";
import { Building2, Globe2, Rocket, Smile, Award, Users } from "lucide-react";

import { AnimatedCounter } from "@/components/ui/animated-counter";
import { rows, str, num, type Content } from "@/features/cms/lib/content";

const ICONS = [Building2, Rocket, Globe2, Smile, Award, Users];

export function StatGridRenderer({ content }: { content: Content }) {
  const stats = rows(content, "stats");
  if (stats.length === 0) return null;

  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map((stat, i) => {
            const Icon = ICONS[i % ICONS.length];
            const label = str(stat, "label");
            return (
              <motion.div
                key={`${label}-${i}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="text-center"
              >
                <Icon className="mx-auto size-5 text-primary" strokeWidth={1.75} />
                <div className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  <AnimatedCounter value={num(str(stat, "value"))} suffix={str(stat, "suffix")} />
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
