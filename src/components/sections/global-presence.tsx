"use client";

import { motion } from "framer-motion";
import { MapPin, Globe2 } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { globalPresence } from "@/lib/about-data";

export function GlobalPresence() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Global Presence"
          title="One delivery hub, built for clients across Europe"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="rounded-xl border border-border bg-card p-8"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-5" strokeWidth={1.75} />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              {globalPresence.hub.city}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {globalPresence.hub.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-xl border border-border bg-card p-8"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-success/10 text-success">
              <Globe2 className="size-5" strokeWidth={1.75} />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              Regions we serve
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {globalPresence.regionsServed.map((region) => (
                <span
                  key={region}
                  className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground/75"
                >
                  {region}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
