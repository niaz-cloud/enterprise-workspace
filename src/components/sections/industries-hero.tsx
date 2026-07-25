"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/ui/animated-counter";

const stats = [
  { value: 20, suffix: "+", label: "Industries served" },
  { value: 50, suffix: "+", label: "Domain projects delivered" },
  { value: 12, suffix: "", label: "Regulatory frameworks navigated" },
  { value: 10, suffix: "+", label: "Countries" },
];

export function IndustriesHero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-section py-20 text-foreground sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute -top-24 left-1/4 size-[30rem] rounded-full opacity-[0.06] blur-3xl"
        style={{
          background: "radial-gradient(circle, var(--success) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary"
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          Industries
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Industry Expertise That Drives Digital Transformation
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground"
        >
          We don&apos;t parachute engineers onto unfamiliar problems. Every
          engagement starts with the regulatory, operational, and business
          context specific to your industry — before a single line of code.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            render={<Link href="#industries-grid" />}
            nativeButton={false}
            className="group h-12 px-6 text-[0.95rem]"
          >
            Explore Industries
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={<Link href="/contact" />}
            nativeButton={false}
            className="h-12 px-6 text-[0.95rem]"
          >
            <CalendarCheck2 className="size-4" />
            Book Discovery Call
          </Button>
        </motion.div>

        <div className="mt-16 grid grid-cols-2 gap-8 border-t border-border pt-10 sm:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + i * 0.08 }}
            >
              <div className="font-heading text-3xl font-semibold sm:text-4xl">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
