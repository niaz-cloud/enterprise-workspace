import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Briefcase,
  Clock,
  Users,
  Target,
  Lightbulb,
  ShieldCheck,
  TrendingUp,
  Cloud,
  FlaskConical,
  Rocket,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { TechBadge } from "@/components/ui/tech-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { DeliverySignal } from "@/components/ui/delivery-signal";
import { ArchitectureDiagram } from "@/components/ui/architecture-diagram";
import { DeviceMockup } from "@/components/ui/device-mockup";
import { CaseStudyCover } from "@/components/sections/case-study-cover";
import { CaseStudyCard } from "@/components/sections/case-study-card";
import { TestimonialCard } from "@/components/sections/testimonial-card";
import { CtaBand } from "@/components/sections/cta-band";
import {
  caseStudies,
  getCaseStudy,
  getRelatedCaseStudies,
} from "@/lib/case-studies-data";
import { deliveryProcess } from "@/lib/services-data";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) return {};

  return {
    title: caseStudy.name,
    description: caseStudy.summary,
    openGraph: {
      title: `${caseStudy.name} | ${siteConfig.name} Case Study`,
      description: caseStudy.summary,
    },
  };
}

const engineeringDeepDive = (caseStudy: NonNullable<ReturnType<typeof getCaseStudy>>) => [
  { icon: ShieldCheck, title: "Security", copy: caseStudy.security },
  { icon: TrendingUp, title: "Scalability", copy: caseStudy.scalability },
  { icon: Cloud, title: "Cloud Infrastructure", copy: caseStudy.cloudInfrastructure },
  { icon: FlaskConical, title: "Testing Process", copy: caseStudy.testingProcess },
  { icon: Rocket, title: "Deployment Strategy", copy: caseStudy.deploymentStrategy },
];

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  if (!caseStudy) notFound();

  const related = getRelatedCaseStudies(slug, 3);
  const index = caseStudies.findIndex((c) => c.slug === slug);
  const next = caseStudies[(index + 1) % caseStudies.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: caseStudy.name,
    description: caseStudy.summary,
    about: caseStudy.industry,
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
        name: "Case Studies",
        item: `${siteConfig.url}/case-studies`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: caseStudy.name,
        item: `${siteConfig.url}/case-studies/${caseStudy.slug}`,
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
      <section className="relative overflow-hidden border-b border-border bg-section text-foreground">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="relative mx-auto max-w-6xl px-6 py-14 lg:px-8">
          <nav className="text-xs text-muted-foreground">
            <Link href="/case-studies" className="hover:text-foreground">
              Case Studies
            </Link>
            <span className="mx-2">/</span>
            <span className="text-foreground/75">{caseStudy.name}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="size-4" />
              {caseStudy.industry}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {caseStudy.country}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" />
              {caseStudy.timeline}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" />
              {caseStudy.teamSize}
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              {caseStudy.engagementModel}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {caseStudy.name}
          </h1>
          <p className="mt-4 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
            {caseStudy.summary}
          </p>

          <CaseStudyCover
            icon={caseStudy.industryIcon}
            className="mt-10 h-56 rounded-xl sm:h-72"
          />
        </div>
      </section>

      {/* Challenge & Goals */}
      <section className="bg-background py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5 text-primary">
              <Target className="size-5" />
              <h2 className="text-xs font-semibold uppercase tracking-wide">
                The Business Challenge
              </h2>
            </div>
            <p className="mt-4 text-balance leading-relaxed text-muted-foreground">
              {caseStudy.challenge}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2.5 text-primary">
              <Lightbulb className="size-5" />
              <h2 className="text-xs font-semibold uppercase tracking-wide">
                Business Goals
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {caseStudy.goals.map((goal) => (
                <li key={goal} className="flex items-start gap-2.5 text-sm text-foreground/80">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  {goal}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Solution & Key Features */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Our Solution" title="What we built" align="left" className="mx-0" />
          <p className="mt-4 max-w-3xl text-balance leading-relaxed text-muted-foreground">
            {caseStudy.solution}
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {caseStudy.keyFeatures.map((feature) => (
              <div
                key={feature}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                <span className="text-sm text-foreground/85">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Architecture"
            title="How the system fits together"
            description="A representative view of the architecture pattern used in this engagement."
          />
          <div className="mt-12">
            <ArchitectureDiagram />
          </div>
        </div>
      </section>

      {/* Development Process */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Development Process" title="How this engagement ran" />
          <div className="mt-12">
            <DeliverySignal stages={deliveryProcess} />
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Technology Stack" title="Built with" />
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {caseStudy.techStack.map((tech) => (
              <TechBadge key={tech.label} tech={tech} className="px-4 py-2 text-sm" />
            ))}
          </div>
        </div>
      </section>

      {/* Screenshots */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Product Walkthrough"
            title="Web, mobile, and admin experience"
            description="Illustrative product mockups — final UI varies per engagement and is covered under NDA where applicable."
          />

          <div className="mt-12 space-y-12">
            <div>
              <h3 className="text-sm font-semibold text-foreground/70">UI Screenshots</h3>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DeviceMockup variant="browser" label="Primary web application" />
                <DeviceMockup variant="browser" label="Key workflow screen" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground/70">Mobile Screenshots</h3>
              <div className="mt-4 flex flex-wrap justify-center gap-6">
                <DeviceMockup variant="mobile" label="Mobile home" />
                <DeviceMockup variant="mobile" label="Mobile detail view" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground/70">Admin Dashboard Screenshots</h3>
              <div className="mt-4">
                <DeviceMockup variant="dashboard" label="Operations dashboard" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering deep dive */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Engineering Detail" title="Security, scale, and delivery discipline" align="left" className="mx-0" />
          <div className="mt-10 divide-y divide-border border-y border-border">
            {engineeringDeepDive(caseStudy).map((item, i) => (
              <div key={item.title} className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-6">
                <div className="flex items-center gap-3 sm:col-span-4">
                  <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <item.icon className="size-4.5 text-primary" strokeWidth={1.75} />
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-8">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business impact & ROI */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Business Impact"
            title="Performance improvements & ROI"
          />
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {caseStudy.businessImpact.map((metric) => (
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
          <p className="mx-auto mt-10 max-w-2xl text-balance text-center leading-relaxed text-muted-foreground">
            {caseStudy.roi}
          </p>
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <TestimonialCard testimonial={caseStudy.testimonial} />
        </div>
      </section>

      {/* Related projects */}
      {related.length > 0 && (
        <section className="border-t border-border bg-section py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Related Projects" title="More engagements like this one" />
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((project) => (
                <CaseStudyCard key={project.slug} caseStudy={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Next project navigation */}
      <section className="bg-background py-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Link
            href={`/case-studies/${next.slug}`}
            className="group flex items-center justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Next case study
              </span>
              <p className="mt-1 text-lg font-semibold text-foreground">{next.name}</p>
            </div>
            <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <CtaBand />

      <div className="bg-background pb-10 text-center">
        <Link
          href="/case-studies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to all case studies
        </Link>
      </div>
    </>
  );
}
