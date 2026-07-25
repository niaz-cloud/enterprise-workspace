import type { Metadata } from "next";

import { CareersHero } from "@/components/sections/careers-hero";
import { WhyWorkWithUs } from "@/components/sections/why-work-with-us";
import { LifeAtCompany } from "@/components/sections/life-at-company";
import { OurCulture } from "@/components/sections/our-culture";
import { HiringProcess } from "@/components/sections/hiring-process";
import { OpenPositions } from "@/components/sections/open-positions";
import { EmployeeBenefits } from "@/components/sections/employee-benefits";
import { EngineeringCulture } from "@/components/sections/engineering-culture";
import { Faq } from "@/components/sections/faq";
import { CtaBand } from "@/components/sections/cta-band";
import { careersFaq } from "@/lib/careers-data";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";
import { jobService } from "@/features/careers/services/job-service";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Build dedicated software teams for international clients on a modern stack, with mentorship, ownership, and a transparent culture. View open engineering, design, and QA roles.",
  openGraph: {
    title: `Careers | ${siteConfig.name}`,
    description:
      "Engineering, design, and QA roles at Midvoy — modern stack, international clients, transparent culture.",
  },
};

const EMPLOYMENT_SCHEMA: Record<string, string> = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACT: "CONTRACTOR",
  INTERNSHIP: "INTERN",
};

export default async function CareersPage() {
  const jobs = await jobService.listPublished();

  const jobPostingsLd = jobs.map((job) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    employmentType: EMPLOYMENT_SCHEMA[job.employmentType] ?? "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: siteConfig.legalName,
      sameAs: siteConfig.url,
    },
    jobLocationType: job.workMode === "REMOTE" ? "TELECOMMUTE" : undefined,
    jobLocation:
      job.workMode !== "REMOTE"
        ? {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressLocality: job.location },
          }
        : undefined,
    url: `${siteConfig.url}/careers/${job.slug}`,
  }));

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Careers", item: `${siteConfig.url}/careers` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }}
      />
      {jobPostingsLd.map((job, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(job) }}
        />
      ))}

      <CareersHero />
      <WhyWorkWithUs />
      <LifeAtCompany />
      <OurCulture />
      <HiringProcess />
      <OpenPositions jobs={jobs} />
      <EmployeeBenefits />
      <EngineeringCulture />
      <Faq title="Hiring Questions" items={careersFaq} />
      <CtaBand
        title="Ready to Build Something Meaningful?"
        description="Explore our open roles, or reach out directly if you don't see the right fit yet — we're always glad to talk."
        primaryLabel="Join Our Team Today"
        primaryHref="#open-positions"
        secondaryLabel="Contact Us"
        secondaryHref="/contact"
      />
    </>
  );
}
