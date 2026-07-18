"use client";

import { motion } from "framer-motion";

export type ProcessStep = { title: string; description: string };

export function ProcessSteps({ steps }: { steps: readonly ProcessStep[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((step, i) => (
        <motion.div
          key={step.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, delay: i * 0.1 }}
          className="relative rounded-xl border border-border bg-card p-6"
        >
          <span className="font-heading text-3xl font-semibold text-primary/25">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-3 font-semibold text-foreground">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {step.description}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
