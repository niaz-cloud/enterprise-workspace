import type { Metadata } from "next";
import { FileText, BookOpen, GraduationCap, Newspaper, LibraryBig } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeatureCard, type FeatureCardData } from "@/components/ui/feature-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CtaBand } from "@/components/sections/cta-band";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Whitepapers, practical guides, eBooks, technical articles and documentation from our engineering and product teams — free resources to help you build better software.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: `Resources | ${siteConfig.name}`,
    description: "Whitepapers, guides, eBooks, technical articles and documentation.",
    url: `${siteConfig.url}/resources`,
  },
};

const resources: FeatureCardData[] = [
  {
    icon: FileText,
    title: "Whitepapers",
    description: "In-depth research and technical points of view on architecture, scale and modernization.",
    meta: "PDF",
    href: "/contact",
    linkLabel: "Request access",
  },
  {
    icon: BookOpen,
    title: "Guides",
    description: "Step-by-step playbooks that turn hard engineering decisions into a repeatable process.",
    meta: "Guide",
    href: "/blog",
    linkLabel: "Browse guides",
  },
  {
    icon: GraduationCap,
    title: "eBooks",
    description: "Long-form, downloadable deep-dives covering platform engineering end to end.",
    meta: "eBook",
    href: "/contact",
    linkLabel: "Download",
  },
  {
    icon: Newspaper,
    title: "Technical Articles",
    description: "Short, focused write-ups from our engineers on real problems and the fixes that shipped.",
    meta: "Article",
    href: "/blog",
    linkLabel: "Read articles",
  },
  {
    icon: LibraryBig,
    title: "Documentation",
    description: "Reference material and integration notes for the platforms and patterns we work with.",
    meta: "Docs",
    href: "/contact",
    linkLabel: "View docs",
  },
];

export default function ResourcesPage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pt-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Insights" },
            { label: "Resources" },
          ]}
        />
      </div>

      <PageHeader
        eyebrow="Resources"
        title="Practical knowledge, freely shared"
        description="Whitepapers, guides, eBooks and documentation from the teams who build production software every day. Learn from what we've shipped."
      />

      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Resource Library"
            title="Everything you need to build with confidence"
            description="Curated material across the topics our clients ask about most — from first architecture decisions to scaling in production."
          />
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map((card) => (
              <FeatureCard key={card.title} card={card} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Looking for something specific?"
        description="Tell us what you're working on and we'll point you to the right resource — or put you in touch with an engineer who has solved it before."
        primaryLabel="Schedule a Consultation"
        primaryHref="/contact"
        secondaryLabel="Read the Blog"
        secondaryHref="/blog"
      />
    </>
  );
}
