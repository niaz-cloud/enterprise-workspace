"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { HomepageClient } from "@/features/projects/types";

/** Above this count the logo wall becomes a slow, seamless auto-scroll marquee. */
const MARQUEE_THRESHOLD = 10;

const TRUST_METRICS: { value: string; label: string }[] = [
  { value: "120+", label: "Projects Delivered" },
  { value: "12", label: "Countries Served" },
  { value: "98%", label: "Client Satisfaction" },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

/* -------------------------------------------------------------------- */
/* Logo wall                                                            */
/* -------------------------------------------------------------------- */

function WallLogo({ client }: { client: HomepageClient }) {
  // Logo uploads have arbitrary, unknown intrinsic dimensions. next/image's
  // `fill` mode needs a pre-sized box (incompatible with true auto-width),
  // and its non-fill mode requires real width/height for remote URLs (which
  // we don't have per logo) to avoid distortion. A native <img> with only
  // height set lets the browser derive genuine auto width from the file's
  // own aspect ratio.
  const content = client.logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={client.logoUrl} alt={`${client.companyName} logo`} loading="lazy" className="h-9 w-auto object-contain" />
  ) : (
    <span aria-hidden="true" className="font-heading text-sm font-semibold text-muted-foreground sm:text-base">
      {initials(client.companyName)}
    </span>
  );

  const body = (
    <span className="group/logo flex h-9 items-center justify-center">
      <span className="opacity-60 transition-opacity duration-500 ease-out group-hover/logo:opacity-100">
        {content}
      </span>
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
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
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
      <div className="relative mt-12 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        <ul className="tb-marquee flex w-max list-none items-center gap-x-20 px-8">
          {track.map((client, i) => (
            <li key={`${client.id}-${i}`} className="shrink-0" aria-hidden={i >= clients.length}>
              <WallLogo client={client} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
      {clients.map((client, i) => (
        <motion.li
          key={client.id}
          className="shrink-0"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, delay: (i % 16) * 0.03, ease: [0.22, 1, 0.36, 1] }}
        >
          <WallLogo client={client} />
        </motion.li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------- */
/* Customer story — one flat, static row (no rotation, no card chrome)  */
/* -------------------------------------------------------------------- */

function CustomerStory({ clients }: { clients: HomepageClient[] }) {
  // Only ever show a client that actually has something to say — a logo and
  // a bare name with no context isn't a "story," it's an orphaned fragment.
  const client = clients.find((c) => c.shortDescription);
  if (!client) return null;

  return (
    <div className="mx-auto mt-12 max-w-3xl border-t border-border pt-8">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-6 sm:text-left">
        <div className="flex size-10 shrink-0 items-center justify-center">
          {client.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- see WallLogo above.
            <img
              src={client.logoUrl}
              alt={`${client.companyName} logo`}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span aria-hidden="true" className="font-heading text-base font-semibold text-muted-foreground">
              {initials(client.companyName)}
            </span>
          )}
        </div>

        <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground sm:text-base">
          <span className="font-medium text-foreground">{client.companyName}</span> — {client.shortDescription}
        </p>

        {client.website && (
          <a
            href={client.website}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Learn more
            <ArrowRight className="size-3.5" />
          </a>
        )}
      </div>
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
    <section aria-labelledby="trusted-by-heading" className="border-b border-border bg-section py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
        <p id="trusted-by-heading" className="text-sm text-muted-foreground sm:text-base">
          Trusted by leading organizations worldwide
        </p>

        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {TRUST_METRICS.map((m, i) => (
            <li key={m.label} className={cn("flex items-center gap-1.5", i > 0 && "border-l border-border pl-6")}>
              <span className="font-semibold text-foreground">{m.value}</span> {m.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <LogoWall clients={clients} />
        <CustomerStory clients={clients} />
      </div>

      <style>{`
        @keyframes tb-marquee-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .tb-marquee { animation: tb-marquee-scroll 64s linear infinite; will-change: transform; }
        .tb-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .tb-marquee { animation: none; }
        }
      `}</style>
    </section>
  );
}
