import type { Metadata } from "next";

import { IndustriesHero } from "@/components/sections/industries-hero";
import { IndustriesGrid } from "@/components/sections/industries-grid";
import { TechMapping } from "@/components/sections/tech-mapping";
import { CtaBand } from "@/components/sections/cta-band";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "Deep domain expertise across Healthcare, FinTech, Retail, Manufacturing, Logistics, and 16 other industries — the right technology and compliance approach for each.",
  openGraph: {
    title: `Industries | ${siteConfig.name}`,
    description:
      "Deep domain expertise across 20 industries — the right technology and compliance approach for each.",
  },
};

export default function IndustriesPage() {
  return (
    <>
      <IndustriesHero />
      <IndustriesGrid />
      <TechMapping />
      <CtaBand />
    </>
  );
}
