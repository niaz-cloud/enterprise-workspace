import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Industry } from "@/lib/industries-data";

export function IndustryCard({ industry }: { industry: Industry }) {
  return (
    <Link
      href={`/industries/${industry.slug}`}
      id={industry.name.toLowerCase().replace(/\s+/g, "-")}
      className="group scroll-mt-24 flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <industry.icon className="size-6" strokeWidth={1.5} />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-foreground">
        {industry.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {industry.overview}
      </p>

      <div className="mt-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
          Key challenge
        </span>
        <p className="mt-1 text-sm text-foreground/75">
          {industry.keyChallenges[0]}
        </p>
      </div>

      <span className="group/link mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        Explore Solutions
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
