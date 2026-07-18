/**
 * Footer link structure.
 *
 * The footer is part of this product's design system and brand identity — its
 * columns and links change very rarely — so it is configuration-driven rather
 * than stored in the CMS. Edit this file to change the footer's link columns;
 * no CMS or migration needed.
 *
 * Company information shown in the footer (name, email, phone, address, social
 * links, copyright) is NOT here — that stays dynamic and comes from Company
 * Settings. See getSiteData() in src/features/cms/services/site-service.ts.
 */

export type FooterConfigLink = {
  label: string;
  href: string;
  isExternal?: boolean;
};

export type FooterConfigColumn = {
  title: string;
  links: FooterConfigLink[];
};

export const footerColumns: FooterConfigColumn[] = [
  {
    title: "Services",
    links: [
      { label: "Dedicated Development Teams", href: "/services#dedicated-teams" },
      { label: "Custom Software Development", href: "/services#custom-software" },
      { label: "Cloud & DevOps", href: "/services#cloud-devops" },
      { label: "UI/UX Design", href: "/services#ui-ux" },
      { label: "QA & Testing", href: "/services#qa-testing" },
      { label: "AI & Machine Learning", href: "/services#ai-ml" },
    ],
  },
  {
    title: "Industries",
    links: [
      { label: "Healthcare", href: "/industries#healthcare" },
      { label: "FinTech", href: "/industries#fintech" },
      { label: "E-commerce", href: "/industries#ecommerce" },
      { label: "Logistics", href: "/industries#logistics" },
      { label: "Manufacturing", href: "/industries#manufacturing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const footerLegalLinks: FooterConfigLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];
