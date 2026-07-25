import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  MapPin,
  Building,
  BarChart3,
  Clock,
  Banknote,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { jobService } from "@/features/careers/services/job-service";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  WORK_MODE_LABELS,
  labelEnum,
} from "@/features/careers/lib/constants";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await jobService.getPublishedBySlug(slug);
  if (!job) return { title: "Position not found" };
  return {
    title: `${job.title} — Careers`,
    description: job.description.slice(0, 160),
  };
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="font-heading text-lg font-semibold text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await jobService.getPublishedBySlug(slug);
  if (!job) notFound();

  const meta = [
    job.department?.name && { icon: Briefcase, label: job.department.name },
    { icon: MapPin, label: job.location },
    { icon: Building, label: labelEnum(WORK_MODE_LABELS, job.workMode) },
    { icon: BarChart3, label: labelEnum(EXPERIENCE_LEVEL_LABELS, job.experienceLevel) },
    { icon: Clock, label: labelEnum(EMPLOYMENT_TYPE_LABELS, job.employmentType) },
    job.salaryRange && { icon: Banknote, label: job.salaryRange },
  ].filter(Boolean) as { icon: typeof Briefcase; label: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    hiringOrganization: { "@type": "Organization", name: siteConfig.legalName, sameAs: siteConfig.url },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location } },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />

      <section className="border-b border-border bg-section py-14">
        <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
          <Link
            href="/careers#open-positions"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            All positions
          </Link>
          <h1 className="mt-5 text-balance font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {job.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {meta.map((m) => (
              <span key={m.label} className="inline-flex items-center gap-1.5">
                <m.icon className="size-4" />
                {m.label}
              </span>
            ))}
          </div>
          <Button
            render={<Link href={`/careers/${job.slug}/apply`} />}
            nativeButton={false}
            size="lg"
            className="group mt-7 h-12 px-6"
          >
            Apply for this role
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </section>

      <section className="bg-background py-14">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-10 px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-8 lg:col-span-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">About the role</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                {job.description}
              </p>
            </div>
            <List title="Responsibilities" items={job.responsibilities} />
            <List title="Requirements" items={job.requirements} />
            <List title="Benefits" items={job.benefits} />
          </div>

          <aside className="space-y-6">
            {job.technologyStack.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Technology
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.technologyStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground/75"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">
                Ready to apply? It takes a few minutes.
              </p>
              <Button
                render={<Link href={`/careers/${job.slug}/apply`} />}
                nativeButton={false}
                className="group mt-4 w-full"
              >
                Apply now
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
