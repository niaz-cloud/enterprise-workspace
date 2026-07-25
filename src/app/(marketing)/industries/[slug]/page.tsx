import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Wrench,
  Plug,
  ScrollText,
  ShieldCheck,
} from "lucide-react";

import { TechBadge } from "@/components/ui/tech-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { ArchitectureDiagram } from "@/components/ui/architecture-diagram";
import { TestimonialCard } from "@/components/sections/testimonial-card";
import { CaseStudyCard } from "@/components/sections/case-study-card";
import { CtaBand } from "@/components/sections/cta-band";
import { industries, getIndustry } from "@/lib/industries-data";
import { getCaseStudy } from "@/lib/case-studies-data";
import { services } from "@/lib/services-data";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) return {};

  return {
    title: `${industry.name} Software Development`,
    description: industry.overview,
    openGraph: {
      title: `${industry.name} Software Development | ${siteConfig.name}`,
      description: industry.overview,
    },
  };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();

  const relatedCaseStudy = industry.relatedCaseStudySlug
    ? getCaseStudy(industry.relatedCaseStudySlug)
    : undefined;
  const relatedServices = services.filter((s) =>
    industry.relatedServiceSlugs.includes(s.slug)
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${industry.name} Software Development`,
    description: industry.overview,
    about: industry.name,
    author: { "@type": "Organization", name: siteConfig.legalName },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Industries",
        item: `${siteConfig.url}/industries`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: industry.name,
        item: `${siteConfig.url}/industries/${industry.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-section py-14 text-foreground">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
          <nav className="text-xs text-muted-foreground">
            <Link href="/industries" className="hover:text-foreground">
              Industries
            </Link>
            <span className="mx-2">/</span>
            <span className="text-foreground/75">{industry.name}</span>
          </nav>

          <div className="mx-auto mt-6 flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <industry.icon className="size-7" strokeWidth={1.5} />
          </div>

          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {industry.name} Software Development
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
            {industry.overview}
          </p>
        </div>
      </section>

      {/* Challenges & Opportunities */}
      <section className="bg-background py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5 text-primary">
              <AlertTriangle className="size-5" />
              <h2 className="text-xs font-semibold uppercase tracking-wide">
                Current Industry Challenges
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {industry.keyChallenges.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-destructive/60" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-center gap-2.5 text-primary">
              <Lightbulb className="size-5" />
              <h2 className="text-xs font-semibold uppercase tracking-wide">
                Digital Transformation Opportunities
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {industry.digitalOpportunities.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Solutions we build */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Software Solutions We Build"
            title={`What we typically build for ${industry.name}`}
            align="left"
            className="mx-0"
          />
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {industry.solutionsWeBuild.map((solution) => (
              <div
                key={solution}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <Wrench className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-sm text-foreground/85">{solution}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended tech + architecture */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Recommended Technologies" title="Our default stack for this sector" />
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {industry.recommendedTech.map((tech) => (
              <TechBadge key={tech.label} tech={tech} className="px-4 py-2 text-sm" />
            ))}
          </div>

          <div className="mt-16">
            <SectionHeading eyebrow="Architecture Example" title="A representative solution pattern" />
            <div className="mt-10">
              <ArchitectureDiagram />
            </div>
          </div>
        </div>
      </section>

      {/* Integration, compliance, security */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Plug className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">
                Integration Capabilities
              </h3>
              <ul className="mt-3 space-y-2">
                {industry.integrationCapabilities.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ScrollText className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">Compliance</h3>
              <ul className="mt-3 space-y-2">
                {industry.compliance.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">Security</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {industry.security}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Success metrics */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Success Metrics"
            title="Representative outcomes from this sector"
          />
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {industry.successMetrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-border bg-card p-6 text-center"
              >
                <div className="font-heading text-3xl font-semibold text-primary">
                  {metric.value}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <TestimonialCard testimonial={industry.testimonial} />
        </div>
      </section>

      {/* Case study */}
      {relatedCaseStudy && (
        <section className="border-t border-border bg-section py-20">
          <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Case Study" title={`${industry.name} in practice`} />
            <div className="mt-10">
              <CaseStudyCard caseStudy={relatedCaseStudy} />
            </div>
          </div>
        </section>
      )}

      {/* Related services */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Related Services" title="How we'd typically engage" />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {relatedServices.map((service) => (
              <Link
                key={service.slug}
                href={`/services#${service.slug}`}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
              >
                <service.icon className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.75} />
                <div>
                  <span className="font-medium text-foreground">
                    {service.title}
                  </span>
                  <ArrowRight className="ml-1.5 inline size-3.5 text-primary transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />

      <div className="bg-background pb-10 text-center">
        <Link
          href="/industries"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to all industries
        </Link>
      </div>
    </>
  );
}
