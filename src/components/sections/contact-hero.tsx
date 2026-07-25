"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ContactHero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-section py-20 text-foreground sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute -top-24 left-1/3 size-[28rem] rounded-full opacity-[0.06] blur-3xl"
        style={{
          background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-3xl px-6 text-center lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Let&apos;s Build Something Great Together
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground"
        >
          Tell us about your product, your team, and your timeline. Whether
          you need one embedded engineer or a full delivery team, we&apos;ll
          come back with a concrete plan, not a generic pitch.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-9 flex justify-center"
        >
          <Button
            size="lg"
            render={<Link href="#contact-form" />}
            nativeButton={false}
            className="group h-12 px-6 text-[0.95rem]"
          >
            Book a Discovery Call
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
