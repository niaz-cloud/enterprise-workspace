import type { Metadata } from "next";

import { LandingHeader } from "@/components/landing/header";
import { LandingHero } from "@/components/landing/hero";
import { LandingServices } from "@/components/landing/services";
import { LandingAbout } from "@/components/landing/about";
import { LandingLogoStrip } from "@/components/landing/logo-strip";
import { LandingTestimonials } from "@/components/landing/testimonials";
import { LandingTeam } from "@/components/landing/team";
import { LandingFooter } from "@/components/landing/footer";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { getLandingSections } from "@/features/cms/services/landing-service";

const HOME_SLUG = "home";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(HOME_SLUG);
}

export default async function Home() {
  const sections = await getLandingSections(HOME_SLUG);

  return (
    <>
      <LandingHeader content={sections.LANDING_HEADER} />
      <main>
        <LandingHero content={sections.LANDING_HERO} />
        <LandingServices content={sections.LANDING_SERVICES} />
        <LandingAbout content={sections.LANDING_ABOUT} />
        <LandingLogoStrip content={sections.LANDING_LOGO_STRIP} />
        <LandingTestimonials content={sections.LANDING_TESTIMONIALS} />
        <LandingTeam content={sections.LANDING_TEAM} />
      </main>
      <LandingFooter content={sections.LANDING_FOOTER} />
    </>
  );
}
