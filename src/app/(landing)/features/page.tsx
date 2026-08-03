import type { Metadata } from "next";

import { LandingHeader } from "@/components/landing/header";
import { LandingFooter } from "@/components/landing/footer";
import { FeaturesHero } from "@/components/features/hero";
import { FeatureRows } from "@/components/features/feature-rows";
import { FeatureGrid } from "@/components/features/feature-grid";
import { FeaturesCta } from "@/components/features/cta";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { getLandingSections } from "@/features/cms/services/landing-service";

const FEATURES_SLUG = "features";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(FEATURES_SLUG);
}

export default async function FeaturesPage() {
  const sections = await getLandingSections(FEATURES_SLUG);

  return (
    <>
      <LandingHeader content={sections.LANDING_HEADER} />
      <main className="bg-white">
        <FeaturesHero content={sections.FEATURES_HERO} />
        <FeatureRows content={sections.FEATURES_ROWS} />
        <FeatureGrid content={sections.FEATURES_GRID} />
        <FeaturesCta content={sections.FEATURES_CTA} />
      </main>
      <LandingFooter content={sections.LANDING_FOOTER} />
    </>
  );
}
