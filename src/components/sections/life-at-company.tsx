"use client";

import { motion } from "framer-motion";
import {
  Building2,
  PartyPopper,
  Presentation,
  Rocket,
  MessagesSquare,
  Users,
  Laptop,
  type LucideIcon,
} from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";

const gallery: { icon: LucideIcon; label: string; tall?: boolean }[] = [
  { icon: Building2, label: "Office Culture", tall: true },
  { icon: PartyPopper, label: "Team Events" },
  { icon: Presentation, label: "Workshops" },
  { icon: Rocket, label: "Hackathons" },
  { icon: MessagesSquare, label: "Knowledge-Sharing Sessions", tall: true },
  { icon: Users, label: "Community Activities" },
  { icon: Laptop, label: "Modern Workspace" },
];

export function LifeAtCompany() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Life at Midvoy"
          title="A team that works hard and shows up for each other"
          description="A snapshot of what a working week actually looks like — illustrative today, replaced with real team photos as we grow this page."
        />

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {gallery.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: (i % 4) * 0.07 }}
              className={
                item.tall
                  ? "relative row-span-2 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-6 text-center"
                  : "relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-6 text-center"
              }
              style={{ minHeight: item.tall ? "17rem" : "8rem" }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  background:
                    "radial-gradient(circle at 30% 20%, var(--primary) 0%, transparent 60%)",
                }}
              />
              <div className="relative flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="size-5" strokeWidth={1.75} />
              </div>
              <span className="relative text-sm font-medium text-foreground/80">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
