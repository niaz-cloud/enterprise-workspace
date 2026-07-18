"use client";

import { motion } from "framer-motion";
import { Target, Telescope } from "lucide-react";

const cards = [
  {
    icon: Target,
    label: "Our Mission",
    copy: "To give international companies a dedicated engineering team they can trust with production systems — staffed with senior talent, run with European delivery discipline, and priced for the long term.",
  },
  {
    icon: Telescope,
    label: "Our Vision",
    copy: "To be the technology partner Bangladesh's engineering talent is known for internationally — the team clients call a partner, not a vendor.",
  },
];

export function MissionVision() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 md:grid-cols-2 lg:px-8">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="rounded-xl border border-border bg-card p-8"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <card.icon className="size-5" strokeWidth={1.75} />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              {card.label}
            </h3>
            <p className="mt-2.5 text-balance leading-relaxed text-muted-foreground">
              {card.copy}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
