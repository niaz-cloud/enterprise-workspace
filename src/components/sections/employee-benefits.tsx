"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/ui/section-heading";
import { employeeBenefits } from "@/lib/careers-data";

export function EmployeeBenefits() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Employee Benefits" title="What's included, beyond salary" />

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {employeeBenefits.map((benefit, i) => (
            <motion.div
              key={benefit.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: (i % 5) * 0.06 }}
              className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 text-center"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <benefit.icon className="size-5" strokeWidth={1.75} />
              </div>
              <span className="text-sm font-medium text-foreground/80">
                {benefit.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
