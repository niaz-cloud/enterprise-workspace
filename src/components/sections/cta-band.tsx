"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

type CtaBandProps = {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
};

export function CtaBand({
  title = "Let's scope your first sprint",
  description = "Tell us about your product and timeline. We'll come back with a concrete team composition, delivery plan, and a discovery call in less than 48 hours.",
  primaryLabel = "Book a Discovery Call",
  primaryHref = "/contact",
  secondaryLabel = "View Case Studies",
  secondaryHref = "/case-studies",
}: CtaBandProps) {
  return (
    <section className="relative overflow-hidden border-t border-border bg-section py-20 text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.06] blur-3xl"
        style={{
          background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto flex max-w-4xl flex-col items-center px-6 text-center lg:px-8"
      >
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-balance text-muted-foreground">
          {description}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            render={<Link href={primaryHref} />}
            nativeButton={false}
            className="group h-12 px-6 text-[0.95rem]"
          >
            {primaryLabel}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          {secondaryLabel && (
            <Button
              size="lg"
              variant="outline"
              render={<Link href={secondaryHref} />}
              nativeButton={false}
              className="h-12 px-6 text-[0.95rem]"
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      </motion.div>
    </section>
  );
}
