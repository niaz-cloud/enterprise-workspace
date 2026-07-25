"use client";

import { motion } from "framer-motion";

import { SectionHeading } from "@/components/ui/section-heading";
import { engineeringCulture } from "@/lib/careers-data";

export function EngineeringCulture() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-5xl px-6 text-center lg:px-8">
        <SectionHeading
          eyebrow="Engineering Culture"
          title="How we actually build software"
          description="The practices every team here is expected to follow, not just the ones written down."
        />

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {engineeringCulture.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground/80"
            >
              <item.icon className="size-4 text-primary" strokeWidth={1.75} />
              {item.label}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
