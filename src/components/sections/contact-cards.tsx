"use client";

import { motion } from "framer-motion";
import { Mail, Phone, Clock } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { contactCards } from "@/lib/contact-data";

export function ContactCards() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Get in Touch" title="Reach the right team, directly" />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {contactCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: (i % 5) * 0.07 }}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <card.icon className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{card.title}</h3>
              <div className="mt-3 space-y-2 text-sm">
                <a
                  href={`mailto:${card.email}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                >
                  <Mail className="size-3.5 shrink-0" />
                  <span className="truncate">{card.email}</span>
                </a>
                <a
                  href={`tel:${card.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                >
                  <Phone className="size-3.5 shrink-0" />
                  {card.phone}
                </a>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <Clock className="mt-0.5 size-3.5 shrink-0" />
                  <span>{card.availability}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
