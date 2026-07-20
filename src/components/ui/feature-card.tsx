import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type FeatureCardData = {
  icon: LucideIcon;
  title: string;
  description: string;
  items?: string[];
  href?: string;
  linkLabel?: string;
  meta?: string;
};

/**
 * Reusable enterprise content card — used across Technologies, Resources and
 * News. Icon tile, title, description, optional pill list, optional link.
 * Purely presentational so it can be composed in any grid.
 */
export function FeatureCard({ card, className }: { card: FeatureCardData; className?: string }) {
  const { icon: Icon, title, description, items, href, linkLabel, meta } = card;

  const body = (
    <div
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all",
        href && "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        {meta && <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{meta}</span>}
        {href && !meta && (
          <ArrowUpRight className="size-4 text-muted-foreground/50 transition-colors group-hover:text-primary" />
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>

      {items && items.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground/75"
            >
              {item}
            </span>
          ))}
        </div>
      )}

      {href && linkLabel && (
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">
          {linkLabel}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-2xl">
        {body}
      </Link>
    );
  }
  return body;
}
