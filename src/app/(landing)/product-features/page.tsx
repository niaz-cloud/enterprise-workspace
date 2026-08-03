import type { Metadata } from "next";

import { ProductFeaturesHeader } from "@/components/product-features/header";
import { ProductFeaturesHero } from "@/components/product-features/hero";
import { ProductFeatureRows } from "@/components/product-features/feature-rows";
import { ProductFeaturesGrid } from "@/components/product-features/features-grid";
import { ProductFeaturesBanner } from "@/components/product-features/banner";
import { ProductFeaturesFooter } from "@/components/product-features/footer";
import { FeaturesCta } from "@/components/features/cta";
import { getLandingSections } from "@/features/cms/services/landing-service";
import { buildPageMetadata } from "@/features/cms/lib/metadata";

const defaultMetadata: Metadata = {
  title: "Who is Midvoy?",
  description: "A Midvoy team feels like your own employees — a seamless, long-term extension of your internal engineering team.",
  alternates: { canonical: "/product-features" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...defaultMetadata, ...(await buildPageMetadata("product-features")) };
}

export default async function ProductFeaturesPage() {
  const sections = await getLandingSections("product-features");

  return (
    <>
      <ProductFeaturesHeader content={sections.PF_HEADER} />
      <main className="bg-white">
        <ProductFeaturesHero content={sections.PF_HERO} />
        <ProductFeatureRows content={sections.PF_FEATURE_ROWS} />
        <ProductFeaturesGrid content={sections.PF_FEATURES_GRID} />
        <ProductFeaturesBanner content={sections.PF_BANNER} />
        <FeaturesCta content={sections.FEATURES_CTA} />
      </main>
      <ProductFeaturesFooter content={sections.PF_FOOTER} />
    </>
  );
}
