import Link from "next/link";

import { SectionHeading } from "@/components/ui/section-heading";
import { industriesCovered } from "@/lib/case-studies-data";

export function IndustriesCovered() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-4xl px-6 text-center lg:px-8">
        <SectionHeading
          eyebrow="Industries Covered"
          title="Domain experience across a dozen regulated and high-growth sectors"
        />

        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {industriesCovered.map((industry) => (
            <Link
              key={industry}
              href={`/industries#${industry.toLowerCase().replace(/\s+/g, "-")}`}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground/75 transition-colors hover:border-primary/30 hover:text-primary"
            >
              {industry}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
