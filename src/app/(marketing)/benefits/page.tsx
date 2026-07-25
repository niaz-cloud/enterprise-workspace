import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeatureCard } from "@/components/ui/feature-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EmployeeBenefits } from "@/components/sections/employee-benefits";
import { LifeAtCompany } from "@/components/sections/life-at-company";
import { HiringProcess } from "@/components/sections/hiring-process";
import { TestimonialCard } from "@/components/sections/testimonial-card";
import { Faq } from "@/components/sections/faq";
import { CtaBand } from "@/components/sections/cta-band";
import { learningTracks, benefitsTestimonials, benefitsFaq } from "@/lib/benefits-data";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";

export const metadata: Metadata = {
  title: "Benefits & Perks",
  description:
    "Competitive salary, flexible hours, remote-friendly culture, health insurance, learning budget, mentorship and more — discover why people love building with our team.",
  alternates: { canonical: "/benefits" },
  openGraph: {
    title: `Benefits & Perks | ${siteConfig.name}`,
    description: "Why you'll love working with us — benefits, culture, learning and growth.",
    url: `${siteConfig.url}/benefits`,
  },
};

export default function BenefitsPage() {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Company" },
      { "@type": "ListItem", position: 3, name: "Benefits & Perks", item: `${siteConfig.url}/benefits` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }} />

      <div className="mx-auto max-w-7xl px-6 pt-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Company" },
            { label: "Benefits & Perks" },
          ]}
        />
      </div>

      <PageHeader
        eyebrow="Benefits & Perks"
        title="Why You'll Love Working With Us"
        description="Join a team where innovation, collaboration, and personal growth come first."
      />

      {/* Benefits grid — reuses the existing EmployeeBenefits section */}
      <EmployeeBenefits />

      {/* Life at the company — reuses the existing LifeAtCompany section */}
      <LifeAtCompany />

      {/* Learning & Development */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Learning & Development"
            title="We invest in how you grow"
            description="Growth isn't an afterthought here — it's built into how we work, from your first week to your next promotion."
          />
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {learningTracks.map((track) => (
              <FeatureCard key={track.title} card={track} />
            ))}
          </div>
        </div>
      </section>

      {/* Hiring process — reuses the existing HiringProcess timeline */}
      <HiringProcess />

      {/* Employee testimonials */}
      <section className="border-t border-border bg-section py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Testimonials" title="What our team says" />
          <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {benefitsTestimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.role} testimonial={testimonial} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — reuses the existing Faq section */}
      <Faq title="Benefits & Perks Questions" items={benefitsFaq} />

      {/* CTA */}
      <CtaBand
        title="Join Our Team"
        description="If this sounds like the kind of place you'd thrive, we'd love to meet you. Explore our open roles and find your fit."
        primaryLabel="View Open Positions"
        primaryHref="/careers#open-positions"
        secondaryLabel="Learn About Careers"
        secondaryHref="/careers"
      />
    </>
  );
}
