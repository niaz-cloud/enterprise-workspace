"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Rocket, Globe2, BadgeCheck, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { HomepageClient } from "@/features/projects/types";

/** Above this count the logo wall becomes a slow, seamless auto-scroll marquee. */
const MARQUEE_THRESHOLD = 10;
/** Featured spotlight auto-rotation interval. */
const ROTATE_MS = 7000;

const TRUST_METRICS: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: Rocket, value: "120+", label: "Projects Delivered" },
  { icon: Globe2, value: "12", label: "Countries Served" },
  { icon: BadgeCheck, value: "98%", label: "Client Satisfaction" },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

/* -------------------------------------------------------------------- */
/* Ambient backdrop — connects visually with the hero                   */
/* -------------------------------------------------------------------- */

function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-50" />
      {/* Primary radial glow, subtly pulsing */}
      <div
        className="tb-glow absolute left-1/2 top-[-14rem] size-[46rem] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
      />
      {/* Floating accent shapes */}
      <div
        className="tb-float-a absolute -left-24 top-24 size-72 rounded-full opacity-[0.07] blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
      />
      <div
        className="tb-float-b absolute -right-24 bottom-10 size-80 rounded-full opacity-[0.06] blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
      />
      {/* Elegant top separator that blends into the hero */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Logo wall                                                            */
/* -------------------------------------------------------------------- */

function WallLogo({ client }: { client: HomepageClient }) {
  const content = client.logoUrl ? (
    <Image
      src={client.logoUrl}
      alt={`${client.companyName} logo`}
      fill
      sizes="(min-width:1280px) 11vw, (min-width:768px) 18vw, 30vw"
      className="object-contain opacity-55 grayscale transition-all duration-500 ease-out group-hover/logo:scale-[1.08] group-hover/logo:opacity-100 group-hover/logo:grayscale-0 motion-reduce:transition-none motion-reduce:group-hover/logo:scale-100"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex size-14 items-center justify-center rounded-2xl border border-border/50 bg-foreground/[0.03] font-heading text-xl font-semibold text-muted-foreground/70 transition-all duration-500 group-hover/logo:scale-[1.08] group-hover/logo:border-primary/30 group-hover/logo:bg-primary/10 group-hover/logo:text-primary motion-reduce:transition-none motion-reduce:group-hover/logo:scale-100"
    >
      {initials(client.companyName)}
    </span>
  );

  const body = (
    <span className="group/logo relative flex h-16 w-full items-center justify-center px-3">
      {content}
      <span className="sr-only">{client.companyName}</span>
    </span>
  );

  if (client.website) {
    return (
      <a
        href={client.website}
        target="_blank"
        rel="noopener noreferrer nofollow"
        aria-label={`${client.companyName} — visit website`}
        className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        {body}
      </a>
    );
  }
  return body;
}

function LogoWall({ clients }: { clients: HomepageClient[] }) {
  const useMarquee = clients.length > MARQUEE_THRESHOLD;

  if (useMarquee) {
    const track = [...clients, ...clients];
    return (
      <div className="relative mt-16 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        <ul className="tb-marquee flex w-max list-none items-center gap-x-16 px-8">
          {track.map((client, i) => (
            <li key={`${client.id}-${i}`} className="w-32 shrink-0 sm:w-40" aria-hidden={i >= clients.length}>
              <WallLogo client={client} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="mx-auto mt-16 grid max-w-6xl list-none grid-cols-3 items-center gap-x-6 gap-y-12 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 sm:gap-x-10">
      {clients.map((client, i) => (
        <motion.li
          key={client.id}
          initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, delay: (i % 16) * 0.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <WallLogo client={client} />
        </motion.li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------- */
/* Featured spotlight                                                   */
/* -------------------------------------------------------------------- */

function SpotlightLogo({ client }: { client: HomepageClient }) {
  return (
    <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background to-secondary/40 shadow-inner sm:size-32">
      {client.logoUrl ? (
        <div className="relative size-full">
          <Image src={client.logoUrl} alt={`${client.companyName} logo`} fill sizes="128px" className="object-contain p-5" />
        </div>
      ) : (
        <span aria-hidden="true" className="font-heading text-4xl font-semibold text-primary">
          {initials(client.companyName)}
        </span>
      )}
    </div>
  );
}

function FeaturedSpotlight({ clients }: { clients: HomepageClient[] }) {
  const reduce = useReducedMotion();
  // Clients with an editorial short description are the featured highlights;
  // fall back to the full set so the spotlight is never empty.
  const withDescription = clients.filter((c) => c.shortDescription);
  const pool = withDescription.length > 0 ? withDescription : clients;
  const [index, setIndex] = useState(0);
  const active = index % pool.length;

  useEffect(() => {
    if (reduce || pool.length <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % pool.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduce, pool.length]);

  if (pool.length === 0) return null;
  const client = pool[active];
  const meta = [client.industry, client.country].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto mt-20 max-w-4xl">
      {/* Gradient border wrapper for a premium edge */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={reduce ? undefined : { duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-[26px] bg-gradient-to-br from-primary/25 via-border/40 to-transparent p-px shadow-2xl shadow-primary/5"
      >
        <div className="group relative overflow-hidden rounded-[25px] border border-border/40 bg-card/60 p-8 backdrop-blur-xl transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10 sm:p-10">
          {/* Soft interior gradient + accent glow */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-transparent to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-primary/10 opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wide text-primary">
              Featured Client
            </span>
          </div>

          <div className="relative mt-6 min-h-44" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -10 }}
                transition={{ duration: reduce ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-7 text-center sm:flex-row sm:items-center sm:gap-9 sm:text-left"
              >
                <SpotlightLogo client={client} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                    {client.companyName}
                  </h3>
                  {meta && <p className="mt-1.5 text-sm font-medium text-primary">{meta}</p>}
                  {client.shortDescription && (
                    <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">{client.shortDescription}</p>
                  )}
                  {client.website && (
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="group/btn mt-6 inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm outline-none transition-all hover:shadow-md hover:shadow-primary/20 focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                      Visit Website
                      <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 motion-reduce:transition-none" />
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Rotation controls — keyboard accessible; also serve reduced-motion nav */}
          {pool.length > 1 && (
            <div className="relative mt-7 flex justify-center gap-2 sm:justify-start" role="tablist" aria-label="Featured clients">
              {pool.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show ${c.companyName}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-2 rounded-full outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-primary/50",
                    i === active ? "w-7 bg-primary" : "w-2 bg-border hover:bg-primary/40"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Section                                                              */
/* -------------------------------------------------------------------- */

/**
 * Public "Trusted by Industry Leaders" section. Data is the published,
 * homepage-flagged subset of the CRM Clients module (single source of truth) —
 * loaded server-side and passed in. Renders nothing when there are no clients.
 */
export function TrustedByClients({ clients }: { clients: HomepageClient[] }) {
  if (clients.length === 0) return null;

  return (
    <section
      aria-labelledby="trusted-by-heading"
      className="relative overflow-hidden border-b border-border bg-section py-24 sm:py-28"
    >
      <Backdrop />

      <div className="relative mx-auto max-w-3xl px-6 text-center lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur-sm">
          <span className="size-1.5 rounded-full bg-primary" />
          Trusted By
        </span>
        <h2
          id="trusted-by-heading"
          className="mt-5 text-balance font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
        >
          Trusted by Industry Leaders
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
          Global organizations trust Nexora Tech to deliver secure, scalable, and enterprise-grade software solutions.
        </p>

        {/* Premium inline trust badges */}
        <ul className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {TRUST_METRICS.map((m) => (
            <li
              key={m.label}
              className="inline-flex items-center gap-2.5 rounded-full border border-border/60 bg-card/60 px-4 py-2 shadow-sm backdrop-blur-sm"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                <m.icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-foreground">{m.value}</span>
              <span className="text-sm text-muted-foreground">{m.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <LogoWall clients={clients} />

        {/* Elegant separator between the logo wall and the spotlight */}
        <div className="mx-auto mt-20 h-px max-w-2xl bg-gradient-to-r from-transparent via-border to-transparent" />

        <FeaturedSpotlight clients={clients} />
      </div>

      <style>{`
        @keyframes tb-marquee-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .tb-marquee { animation: tb-marquee-scroll 64s linear infinite; will-change: transform; }
        .tb-marquee:hover { animation-play-state: paused; }
        @keyframes tb-glow-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.75; } }
        .tb-glow { animation: tb-glow-pulse 8s ease-in-out infinite; }
        @keyframes tb-float-a { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-22px); } }
        @keyframes tb-float-b { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(20px); } }
        .tb-float-a { animation: tb-float-a 13s ease-in-out infinite; will-change: transform; }
        .tb-float-b { animation: tb-float-b 16s ease-in-out infinite; will-change: transform; }
        @media (prefers-reduced-motion: reduce) {
          .tb-marquee, .tb-glow, .tb-float-a, .tb-float-b { animation: none; }
        }
      `}</style>
    </section>
  );
}
