/**
 * Section definitions for the approved Figma /product-features design.
 *
 * Same contract as ./landing-sections.ts. As with the /features rows, the
 * per-row *layout* values (which side the figure sits on, column gap, section
 * padding, heading colour, figure clamping) stay in the component: they are
 * Figma decisions rather than content, so exposing them would let an editor
 * break the pixel-perfect composition. Only copy and imagery live here and the
 * layout is zipped back on by index.
 *
 * Client-safe (no Prisma, no Zod).
 */

import type { SectionDefinition } from "./sections";

const HERO_INTRO =
  "traditional outsourcing often means handing over an entire project and waiting for a finished product with minimal daily involvement. That’s not how we operate.";

const HERO_PARAGRAPH_1 =
  "Midvoy is a specialized IT and software development partner that helps organizations scale their engineering capacity with highly skilled full-time developers. We bridge the gap between talented international software engineers and ambitious organizations, offering a seamless, long-term extension of your internal team.";

const HERO_PARAGRAPH_2 =
  "Our developers operate in dedicated, full-time positions. They do not work on a project-by-project basis—they function as permanent team members fully integrated into your development culture, at a fraction of the local hiring cost.\nA Midvoy team feels like your own employees\ntraditional outsourcing often means handing over an entire project and waiting for a finished product with minimal daily involvement. That’s not how we operate.";

const HERO_PARAGRAPH_3 =
  "Midvoy offers regular, full-time developers who report directly to you. Our model is built on dedicated collaboration: your offshore team works directly alongside your local developers without intermediaries. You maintain complete technical control, leadership, and vision while we handle the operational, HR, and facility logistics on the ground.\nWhether you are struggling to find qualified local talent or looking to optimize your engineering budget, Midvoy provides a flexible, scalable solution built on stability and trust.";

export const PRODUCT_FEATURES_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  PF_HEADER: {
    type: "PF_HEADER",
    label: "Product Features — Header",
    description: "Sticky nav bar: centre navigation links and the client login button.",
    fields: [
      { key: "logo", label: "Logo", type: "image" },
      { key: "logoAlt", label: "Logo alt text", type: "text" },
      {
        key: "navLinks",
        label: "Navigation links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          {
            key: "href",
            label: "Link",
            type: "text",
            placeholder: "/pricing",
          },
        ],
      },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "text" },
    ],
    defaultContent: {
      logo: "/brand/midvoy-logo.svg",
      logoAlt: "Midvoy",
      // A link with no href renders as plain text in the approved design.
      navLinks: [
        { label: "Product Features", href: "/product-features" },
        { label: "Pricing", href: "/pricing" },
        { label: "Use Case", href: "/blog/what-is-cac-and-how-do-i-calculate-it" },
        { label: "Community", href: "" },
      ],
      ctaLabel: "Client Login",
      ctaHref: "#",
    },
  },

  PF_HERO: {
    type: "PF_HERO",
    label: "Product Features — Hero",
    description: "Centred headline, intro line, full-width photo, and the “Who is Midvoy?” copy block.",
    fields: [
      { key: "title", label: "Headline", type: "text" },
      { key: "intro", label: "Intro paragraph", type: "textarea" },
      { key: "heroImage", label: "Hero image", type: "image" },
      { key: "heroAlt", label: "Hero image alt text", type: "text" },
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "sectionTitle", label: "Section heading", type: "text" },
      {
        key: "paragraphs",
        label: "Body paragraphs",
        type: "repeater",
        itemLabel: "Paragraph",
        fields: [
          {
            key: "text",
            label: "Text",
            type: "textarea",
            placeholder: "One line per forced line break.",
          },
        ],
      },
    ],
    defaultContent: {
      title: "A Midvoy team feels like your own employees",
      intro: HERO_INTRO,
      heroImage: "/brand/product-features/hero-team.jpg",
      heroAlt: "Developer team collaborating at a workstation",
      eyebrow: "FEATURE",
      sectionTitle: "Who is Midvoy?",
      // Each newline inside a paragraph renders as a forced <br /> break.
      paragraphs: [
        { text: HERO_PARAGRAPH_1 },
        { text: HERO_PARAGRAPH_2 },
        { text: HERO_PARAGRAPH_3 },
      ],
    },
  },

  PF_FEATURE_ROWS: {
    type: "PF_FEATURE_ROWS",
    label: "Product Features — Step Rows",
    description:
      "Four image/copy steps under a two-line heading. Layout (side, spacing, heading colour) is fixed by the design; only copy and images are editable.",
    fields: [
      { key: "headingLine1", label: "Section heading — line 1", type: "text" },
      {
        key: "headingLine2",
        label: "Section heading — line 2",
        type: "text",
        help: "The break only applies from the small breakpoint up; the text reflows below that.",
      },
      { key: "eyebrow", label: "Row eyebrow", type: "text" },
      { key: "ctaLabel", label: "Row button label", type: "text" },
      { key: "ctaHref", label: "Row button link", type: "text" },
      {
        key: "rows",
        label: "Rows",
        type: "repeater",
        itemLabel: "Row",
        fields: [
          { key: "titleLine1", label: "Title — line 1", type: "text" },
          {
            key: "titleLine2",
            label: "Title — line 2",
            type: "text",
            placeholder: "Leave empty for a single-line title",
          },
          { key: "body", label: "Description", type: "textarea" },
          { key: "image", label: "Image", type: "image" },
          { key: "alt", label: "Image alt text", type: "text" },
        ],
      },
    ],
    defaultContent: {
      headingLine1: "How to Work Together for the Best",
      headingLine2: "Results (Step-by-Step)",
      eyebrow: "FEATURE",
      ctaLabel: "Request demo",
      ctaHref: "/contact",
      rows: [
        {
          titleLine1: "Define Your Requirements",
          titleLine2: "",
          body: "Tell us the exact roles, tech stack, experience levels, and team dynamics you need. We use your requirements to source and screen the precise engineering profiles that fit your organization's goals.",
          image: "/brand/product-features/row-define-requirements.jpg",
          alt: "Team defining engineering requirements together",
        },
        {
          titleLine1: "Select and Interview",
          titleLine2: "Candidates",
          body: "We present top-tier candidates for your review. You conduct the final technical and culture-fit interviews, ensuring that whoever joins your team meets your standards and aligns with your working style.",
          image: "/brand/product-features/row-select-interview.jpg",
          alt: "Interview in progress with a candidate",
        },
        {
          titleLine1: "Onboard and Integrate",
          titleLine2: "",
          body: "Once selected, your new developers are onboarded directly into your daily workflows, communication tools (Slack, Teams, Jira), and team rituals. They report directly to your team lead, working full-time on your backlog.",
          image: "/brand/product-features/row-onboard-integrate.jpg",
          alt: "Developer onboarding into daily team workflows",
        },
        {
          titleLine1: "Scale and Optimize",
          titleLine2: "continuously",
          body: "As your product and roadmap evolve, your Midvoy setup adapts with you. Midvoy handles HR, local compliance, equipment, and retention initiatives to ensure high job satisfaction and low turnover, allowing you to easily scale the team up or adjust skill sets as needed.",
          image: "/brand/product-features/row-scale-optimize.jpg",
          alt: "Team scaling and optimizing their workflow",
        },
      ],
    },
  },

  PF_FEATURES_GRID: {
    type: "PF_FEATURES_GRID",
    label: "Product Features — Card Grid",
    description: "Six icon cards, each with its own description, under the “Why with Midvoy?” heading.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "titleLine1", label: "Title — line 1", type: "text" },
      {
        key: "titleLine2",
        label: "Title — line 2",
        type: "text",
        help: "The approved design uses a single line; leave empty to keep it.",
      },
      {
        key: "cards",
        label: "Cards",
        type: "repeater",
        itemLabel: "Card",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Description", type: "textarea" },
          { key: "icon", label: "Icon", type: "image" },
          {
            key: "width",
            label: "Icon width (px)",
            type: "text",
            placeholder: "32.5",
          },
          {
            key: "height",
            label: "Icon height (px)",
            type: "text",
            placeholder: "32.5",
          },
        ],
      },
    ],
    defaultContent: {
      eyebrow: "INCLUDED",
      titleLine1: "Why with Midvoy?",
      titleLine2: "",
      // Each glyph is exported at the exact size Figma insets it to inside the
      // 40px icon slot, so it renders at its intrinsic size rather than stretched.
      cards: [
        {
          title: "Rapid Deployment",
          body: "Bypass backend setup and deploy enterprise-ready AI workflows in days.",
          icon: "/brand/features/icon-perfect-fit.svg",
          width: "32.5",
          height: "32.5",
        },
        {
          title: "Enterprise Security",
          body: "Protect intellectual property with robust data isolation and enterprise-grade compliance controls.",
          icon: "/brand/features/icon-hire-globally.svg",
          width: "32.5",
          height: "32.5",
        },
        {
          title: "Seamless Integration",
          body: "Connect intelligent AI automation directly into your existing software and data tools.",
          icon: "/brand/features/icon-data-driven.svg",
          width: "30",
          height: "33.75",
        },
        {
          title: "Measurable Productivity",
          body: "Eliminate operational bottlenecks to boost output quality while drastically reducing costs.",
          icon: "/brand/features/icon-simplify-hiring.svg",
          width: "30.01",
          height: "33.82",
        },
        {
          title: "Predictable Scalability",
          body: "Scale AI workloads smoothly without incurring unexpected infrastructure or engineering costs.",
          icon: "/brand/features/icon-tailored.svg",
          width: "30.15",
          height: "30.15",
        },
        {
          title: "Future-Proof Innovation",
          body: "Continuously leverage cutting-edge AI models without risking technological obsolescence or rebuilds.",
          icon: "/brand/features/icon-best-fits.svg",
          width: "32.5",
          height: "31.25",
        },
      ],
    },
  },

  PF_BANNER: {
    type: "PF_BANNER",
    label: "Product Features — Banner",
    description: "The full-bleed photo band between the card grid and the closing CTA.",
    fields: [
      { key: "image", label: "Banner image", type: "image" },
      {
        key: "alt",
        label: "Alt text",
        type: "text",
        help: "Left empty in the approved design — the band is decorative.",
      },
    ],
    defaultContent: {
      image: "/brand/product-features/banner.jpg",
      alt: "",
    },
  },

  PF_FOOTER: {
    type: "PF_FOOTER",
    label: "Product Features — Footer",
    description: "Logo, office addresses, the resources/company link columns, certification badges, and the legal bar.",
    fields: [
      { key: "logo", label: "Logo", type: "image" },
      { key: "logoAlt", label: "Logo alt text", type: "text" },
      {
        key: "offices",
        label: "Offices",
        type: "repeater",
        itemLabel: "Office",
        fields: [
          { key: "name", label: "Name", type: "text" },
          {
            key: "addressLines",
            label: "Address",
            type: "textarea",
            placeholder: "One line per row",
          },
          { key: "phone", label: "Phone", type: "text" },
        ],
      },
      { key: "resourcesTitle", label: "Resources column heading", type: "text" },
      {
        key: "resourcesLinks",
        label: "Resources links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "href", label: "Link", type: "text" },
        ],
      },
      { key: "companyTitle", label: "Company column heading", type: "text" },
      {
        key: "companyLinks",
        label: "Company links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "href", label: "Link", type: "text" },
        ],
      },
      { key: "badgeImage", label: "Certification badge", type: "image" },
      { key: "badgeAlt", label: "Certification badge alt text", type: "text" },
      {
        key: "badgeCount",
        label: "Badge repeat count",
        type: "text",
        placeholder: "3",
      },
      { key: "copyright", label: "Copyright line", type: "text" },
      {
        key: "legalLinks",
        label: "Legal links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "href", label: "Link", type: "text" },
        ],
      },
    ],
    defaultContent: {
      logo: "/brand/midvoy-logo.svg",
      logoAlt: "Midvoy",
      offices: [
        {
          name: "Head Office",
          addressLines: "Rauthausgasse 17  12059 Berlin Germany",
          phone: "+49 30 12345678",
        },
        {
          name: "Dhaka Office",
          addressLines: "House 32, Road 11, Dhanmondi, Dhaka, Bangladesh",
          phone: "+88 09123456789",
        },
      ],
      resourcesTitle: "Resources",
      resourcesLinks: [
        { label: "Blog", href: "/blog" },
        { label: "Apps", href: "#" },
        { label: "Learn", href: "#" },
        { label: "Integrations", href: "#" },
        { label: "Careers", href: "#" },
      ],
      companyTitle: "Company",
      companyLinks: [
        { label: "Our Story", href: "#" },
        { label: "Our Team", href: "#" },
        { label: "Press", href: "#" },
        { label: "Contact Us", href: "/contact" },
      ],
      badgeImage: "/brand/product-features/iso-badge.png",
      badgeAlt: "ISO 27001 certified",
      badgeCount: "3",
      copyright: "Midvoy • Copyright © 2023 • All rights reserved",
      legalLinks: [
        { label: "Terms of service", href: "#" },
        { label: "Privacy policy", href: "#" },
      ],
    },
  },
};
