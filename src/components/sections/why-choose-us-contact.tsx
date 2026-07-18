"use client";

import { WhyChooseUs } from "@/components/sections/why-choose-us";
import { whyChooseUsContact } from "@/lib/contact-data";

export function WhyChooseUsContact() {
  return (
    <WhyChooseUs
      eyebrow="Why Clients Choose Us"
      title="What international clients tell us matters most"
      items={whyChooseUsContact}
    />
  );
}
