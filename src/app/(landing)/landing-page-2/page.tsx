import type { Metadata } from "next";

import { ProductFeaturesHeader } from "@/components/product-features/header";
import { ProductFeaturesFooter } from "@/components/product-features/footer";
import { LandingPage2Hero } from "@/components/landing-page-2/hero";
import { LandingPage2Services } from "@/components/landing-page-2/services";
import { LandingPage2About } from "@/components/landing-page-2/about";
import { LandingPage2LogoStrip } from "@/components/landing-page-2/logo-strip";
import { LandingPage2Testimonials } from "@/components/landing-page-2/testimonials";
import { LandingPage2Team } from "@/components/landing-page-2/team";
import { getLandingSections } from "@/features/cms/services/landing-service";
import { buildPageMetadata } from "@/features/cms/lib/metadata";

const defaultMetadata: Metadata = {
  title: "Scale Your Engineering Capabilities Effortlessly",
  description: "And we successfully provide services and teams from our development center to our clients.",
  alternates: { canonical: "/landing-page-2" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...defaultMetadata, ...(await buildPageMetadata("landing-page-2")) };
}

export default async function LandingPage2() {
  const sections = await getLandingSections("landing-page-2");

  return (
    <>
      <ProductFeaturesHeader content={sections.PF_HEADER} />
      <main>
        <LandingPage2Hero content={sections.LP2_HERO} />
        <LandingPage2Services content={sections.LP2_SERVICES} />
        <LandingPage2About content={sections.LP2_ABOUT} />
        <LandingPage2LogoStrip content={sections.LP2_LOGO_STRIP} />
        <LandingPage2Testimonials content={sections.LP2_TESTIMONIALS} />
        <LandingPage2Team content={sections.LP2_TEAM} />
      </main>
      <ProductFeaturesFooter content={sections.PF_FOOTER} />
    </>
  );
}
