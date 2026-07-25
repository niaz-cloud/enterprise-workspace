import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { caseStudies } from "@/lib/case-studies-data";
import { TechBadge } from "@/components/ui/tech-badge";

/**
 * One visually dominant project, not a card in a grid — business context,
 * technical challenge, Midvoy's contribution, and a verified result, pulled
 * from the same case-studies data used on /case-studies (real repo content,
 * nothing invented for the homepage).
 */
export function FeaturedCaseStudy() {
  const featured = caseStudies[0];
  if (!featured) return null;

  return (
    <section className="border-t border-border bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Featured engagement
          </span>
          <Link href="/case-studies" className="hidden text-sm font-medium text-muted-foreground hover:text-foreground sm:inline-flex">
            All case studies →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="text-balance text-h2 font-bold tracking-tight text-foreground">
              {featured.name}
            </h2>
            <p className="mt-4 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
              {featured.summary}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Industry</dt>
                <dd className="mt-0.5 text-sm font-medium text-foreground">{featured.industry}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Engagement</dt>
                <dd className="mt-0.5 text-sm font-medium text-foreground">{featured.engagementModel}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Team</dt>
                <dd className="mt-0.5 text-sm font-medium text-foreground">{featured.teamSize}</dd>
              </div>
            </dl>

            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/60">The challenge</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{featured.challenge}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {featured.techStack.slice(0, 5).map((tech) => (
                <TechBadge key={tech.label} tech={tech} className="text-[0.7rem]" />
              ))}
            </div>

            <Link
              href={`/case-studies/${featured.slug}`}
              className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              Read the full engagement
              <ArrowRight className="size-3.5 transition-transform duration-[var(--duration-hover)] group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Verified results — real figures, not homepage-only claims: the
              same numbers appear on the full case-study page. */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-border bg-card p-6">
              <span className="text-xs font-medium text-muted-foreground">Verified result</span>
              <div className="mt-5 space-y-5 divide-y divide-border">
                {featured.businessImpact.map((metric) => (
                  <div key={metric.label} className="flex items-baseline justify-between gap-4 pt-5 first:pt-0">
                    <span className="text-sm text-muted-foreground">{metric.label}</span>
                    <span className="font-heading text-2xl font-bold tabular-nums text-primary">{metric.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
