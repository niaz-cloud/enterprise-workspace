import type { Metadata } from "next";

import { LandingHeader } from "@/components/landing/header";
import { LandingFooter } from "@/components/landing/footer";
import { PricingHero } from "@/components/pricing/hero";
import { PricingPlans } from "@/components/pricing/plans";
import { PricingFaq } from "@/components/pricing/faq";
import { PricingTestimonials } from "@/components/pricing/testimonials";
import { PricingSupportCta } from "@/components/pricing/support-cta";
import { FeaturesCta } from "@/components/features/cta";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { getLandingSections } from "@/features/cms/services/landing-service";

const PRICING_SLUG = "pricing";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(PRICING_SLUG);
}

export default async function PricingPage() {
  const sections = await getLandingSections(PRICING_SLUG);

  return (
    <>
      <LandingHeader content={sections.LANDING_HEADER} />
      <main className="bg-white">
        <PricingHero content={sections.PRICING_HERO} />
        <PricingPlans content={sections.PRICING_PLANS} />
        <PricingFaq content={sections.PRICING_FAQ} />
        <PricingTestimonials content={sections.PRICING_TESTIMONIALS} />
        <PricingSupportCta content={sections.PRICING_SUPPORT_CTA} />
        <FeaturesCta content={sections.FEATURES_CTA} />
      </main>
      <LandingFooter content={sections.LANDING_FOOTER} />
    </>
  );
}
