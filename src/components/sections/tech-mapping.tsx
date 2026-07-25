import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { TechBadge } from "@/components/ui/tech-badge";
import { getIndustry, type Industry } from "@/lib/industries-data";

const EXAMPLE_SLUGS = ["healthcare", "fintech", "retail", "manufacturing"] as const;

export function TechMapping() {
  const examples = EXAMPLE_SLUGS.map(getIndustry).filter(
    (industry): industry is Industry => industry !== undefined
  );

  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technology Mapping"
          title="The right stack for the industry, not a one-size-fits-all default"
          description="A sample of how our recommended technologies shift by sector — every industry page includes its own full mapping."
        />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {examples.map((industry) => (
            <div
              key={industry.slug}
              className="rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <industry.icon className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">
                {industry.name}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {industry.recommendedTech.map((tech) => (
                  <TechBadge key={tech.label} tech={tech} className="text-[0.7rem]" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="#industries-grid"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            See technology mapping for all 20 industries
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
