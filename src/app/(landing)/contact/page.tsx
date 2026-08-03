import type { Metadata } from "next";

import { LandingHeader } from "@/components/landing/header";
import { LandingFooter } from "@/components/landing/footer";
import { ContactHelpCards } from "@/components/contact/help-cards";
import { ContactHero } from "@/components/contact/hero";
import { PricingFaq } from "@/components/pricing/faq";
import { FeaturesCta } from "@/components/features/cta";
import { getLandingSections } from "@/features/cms/services/landing-service";
import { buildPageMetadata } from "@/features/cms/lib/metadata";

const defaultMetadata: Metadata = {
  title: "Here to help",
  description: "Have a question, suggestion, or just want to learn more about our innovative AI-powered hiring solutions? Get in touch!",
  alternates: { canonical: "/contact" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...defaultMetadata, ...(await buildPageMetadata("contact")) };
}

export default async function ContactPage() {
  const sections = await getLandingSections("contact");
  return (
    <>
      <LandingHeader content={sections.LANDING_HEADER} />
      <main className="bg-white">
        <ContactHelpCards content={sections.CONTACT_HELP} />
        <ContactHero content={sections.CONTACT_HERO} />
        <PricingFaq content={sections.CONTACT_FAQ} />
        <FeaturesCta content={sections.FEATURES_CTA} />
      </main>
      <LandingFooter content={sections.LANDING_FOOTER} />
    </>
  );
}
