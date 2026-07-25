import type { Metadata } from "next";

import { ContactHero } from "@/components/sections/contact-hero";
import { ContactCards } from "@/components/sections/contact-cards";
import { ContactFormSection } from "@/components/sections/contact-form-section";
import { OfficeLocations } from "@/components/sections/office-locations";
import { BusinessInfo } from "@/components/sections/business-info";
import { WhyChooseUsContact } from "@/components/sections/why-choose-us-contact";
import { Faq } from "@/components/sections/faq";
import { DiscoveryCallCta } from "@/components/sections/discovery-call-cta";
import { SocialLinks } from "@/components/sections/social-links";
import { CtaBand } from "@/components/sections/cta-band";
import { contactFaq } from "@/lib/contact-data";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Book a discovery call with Midvoy to scope a dedicated development team, custom software project, or cloud engagement — response within 24 hours.",
  openGraph: {
    title: `Contact | ${siteConfig.name}`,
    description:
      "Book a discovery call to scope your next software engagement with Midvoy.",
  },
};

export default function ContactPage() {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Contact", item: `${siteConfig.url}/contact` },
    ],
  };

  const contactPageLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${siteConfig.name}`,
    url: `${siteConfig.url}/contact`,
    about: {
      "@type": "Organization",
      name: siteConfig.legalName,
      email: siteConfig.email,
      telephone: siteConfig.phone,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(contactPageLd) }}
      />

      <ContactHero />
      <ContactCards />
      <ContactFormSection />
      <OfficeLocations />
      <BusinessInfo />
      <WhyChooseUsContact />
      <Faq title="Frequently Asked Questions" items={contactFaq} />
      <DiscoveryCallCta />
      <SocialLinks />
      <CtaBand
        title="Ready to Start Your Next Software Project?"
        description="Book a discovery call or send us a message above — either way, you'll hear from a real engineer, not a sales script."
        primaryLabel="Let's Talk"
        primaryHref="#contact-form"
        secondaryLabel="View Case Studies"
        secondaryHref="/case-studies"
      />
    </>
  );
}
