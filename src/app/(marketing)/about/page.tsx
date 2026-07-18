import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { MissionVision } from "@/components/sections/mission-vision";
import { CoreValues } from "@/components/sections/core-values";
import { WhyChooseUs } from "@/components/sections/why-choose-us";
import { GlobalPresence } from "@/components/sections/global-presence";
import { Leadership } from "@/components/sections/leadership";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Nexora Tech is a Bangladesh-based software engineering partner built for European and international enterprises — senior talent, transparent delivery, long-term partnership.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Nexora Tech"
        title="An engineering partner, not a staffing vendor"
        description="We started Nexora Tech to close the gap between offshore economics and enterprise-grade delivery — senior engineers, transparent process, and a working culture built around European expectations."
      />
      <MissionVision />
      <CoreValues />
      <WhyChooseUs />
      <GlobalPresence />
      <Leadership />
      <CtaBand />
    </>
  );
}
