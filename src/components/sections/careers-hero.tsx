"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CareersHero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-section py-20 text-foreground sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute -top-24 right-1/4 size-[30rem] rounded-full opacity-10 blur-3xl"
        style={{
          background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-foreground/75"
        >
          <Sparkles className="size-3.5 text-primary" />
          Careers at Nexora Tech
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-5 text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
        >
          Build Software. Build Your Career. Build the Future.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground"
        >
          Engineers join Nexora Tech for the international client work and
          modern stack — and stay for the mentorship, the ownership, and a
          team that takes engineering craft as seriously as they do.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            render={<Link href="#open-positions" />}
            nativeButton={false}
            className="group h-12 px-6 text-[0.95rem]"
          >
            View Open Positions
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={<Link href="#open-positions" />}
            nativeButton={false}
            className="h-12 px-6 text-[0.95rem]"
          >
            Join Our Team
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
