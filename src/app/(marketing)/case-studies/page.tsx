import type { Metadata } from "next";

import { CaseStudiesHero } from "@/components/sections/case-studies-hero";
import { CaseStudiesExplorer } from "@/components/sections/case-studies-explorer";
import { BusinessMetrics } from "@/components/sections/business-metrics";
import { IndustriesCovered } from "@/components/sections/industries-covered";
import { CtaBand } from "@/components/sections/cta-band";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Case Studies",
  description:
    "Real engagements, real business outcomes — dedicated development teams, fintech ledgers, healthcare portals, and logistics platforms delivered for international clients.",
  openGraph: {
    title: `Case Studies | ${siteConfig.name}`,
    description:
      "Real engagements, real business outcomes across FinTech, Healthcare, Retail, Logistics, Manufacturing, and EdTech.",
  },
};

export default function CaseStudiesPage() {
  return (
    <>
      <CaseStudiesHero />
      <CaseStudiesExplorer />
      <BusinessMetrics />
      <IndustriesCovered />
      <CtaBand />
    </>
  );
}
