"use client";

import { motion } from "framer-motion";
import { Building2, Globe2, Rocket, Smile } from "lucide-react";

import { AnimatedCounter } from "@/components/ui/animated-counter";

// Placeholder figures — replace with the company's real, verifiable numbers before launch.
const stats = [
  { icon: Building2, value: 8, suffix: "+", label: "Years in business" },
  { icon: Rocket, value: 120, suffix: "+", label: "Projects delivered" },
  { icon: Globe2, value: 12, suffix: "+", label: "Countries served" },
  { icon: Smile, value: 98, suffix: "%", label: "Client satisfaction" },
];

export function Stats() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="text-center"
            >
              <stat.icon className="mx-auto size-5 text-primary" strokeWidth={1.75} />
              <div className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
