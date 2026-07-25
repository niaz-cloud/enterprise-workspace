export const siteConfig = {
  name: "Midvoy",
  legalName: "Midvoy",
  tagline: "Dedicated software teams for international enterprises",
  description:
    "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
  url: "https://midvoy.com",
  locale: "en_US",
  email: "hello@midvoy.com",
  phone: "+880 2 5566 7788",
  address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
  // No verified Midvoy social profiles exist yet — left empty rather than
  // carrying over the old Nexora handles. Consumers (footer, JSON-LD,
  // SocialLinks) all guard on truthiness, so empty values render nothing
  // rather than a broken link.
  social: {
    linkedin: "",
    twitter: "",
    github: "",
    facebook: "",
    instagram: "",
    behance: "",
  },
} as const;
// The primary header navigation lives in src/config/navigation.ts and the
// footer link columns in src/config/footer.ts — both configuration-driven.
