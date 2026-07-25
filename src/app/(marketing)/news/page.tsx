import type { Metadata } from "next";
import { Building2, Rocket, CalendarDays, Newspaper } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeatureCard, type FeatureCardData } from "@/components/ui/feature-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CtaBand } from "@/components/sections/cta-band";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "News",
  description:
    "Company updates, product announcements, upcoming events and press releases from our team — the latest on what we're building and where we're headed.",
  alternates: { canonical: "/news" },
  openGraph: {
    title: `News | ${siteConfig.name}`,
    description: "Company updates, product announcements, events and press releases.",
    url: `${siteConfig.url}/news`,
  },
};

const categories: FeatureCardData[] = [
  {
    icon: Building2,
    title: "Company Updates",
    description: "Milestones, team growth and the moves that shape where we're going next.",
    meta: "Update",
  },
  {
    icon: Rocket,
    title: "Product Announcements",
    description: "New capabilities, platform releases and improvements as they ship.",
    meta: "Product",
  },
  {
    icon: CalendarDays,
    title: "Events",
    description: "Conferences, webinars and meetups where you can meet our team in person.",
    meta: "Event",
  },
  {
    icon: Newspaper,
    title: "Press Releases",
    description: "Official announcements and media coverage for journalists and partners.",
    meta: "Press",
  },
];

const featured: { tag: string; date: string; title: string; excerpt: string }[] = [
  {
    tag: "Company Update",
    date: "Coming soon",
    title: "We're expanding our engineering team across three new regions",
    excerpt: "A look at how we're scaling delivery capacity while keeping our senior-first hiring bar.",
  },
  {
    tag: "Product Announcement",
    date: "Coming soon",
    title: "Introducing our next-generation delivery platform",
    excerpt: "Faster onboarding, tighter feedback loops and clearer reporting for every engagement.",
  },
  {
    tag: "Event",
    date: "Coming soon",
    title: "Join us at the upcoming Cloud & AI Summit",
    excerpt: "Our engineers will share lessons from shipping AI features into production at scale.",
  },
];

export default function NewsPage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pt-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Insights" },
            { label: "News" },
          ]}
        />
      </div>

      <PageHeader
        eyebrow="News"
        title="What we're building, announcing and attending"
        description="Company updates, product announcements, events and press — the latest from our team, all in one place."
      />

      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Newsroom" title="Browse by category" />
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((card) => (
              <FeatureCard key={card.title} card={card} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Latest" title="Recent highlights" align="left" />
          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {featured.map((item) => (
              <article key={item.title} className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{item.tag}</span>
                  <span className="text-muted-foreground">{item.date}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold leading-snug text-foreground">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Want the latest in your inbox?"
        description="We share meaningful updates only — no noise. Reach out and we'll keep you posted on the milestones that matter."
        primaryLabel="Schedule a Consultation"
        primaryHref="/contact"
        secondaryLabel="Read the Blog"
        secondaryHref="/blog"
      />
    </>
  );
}
