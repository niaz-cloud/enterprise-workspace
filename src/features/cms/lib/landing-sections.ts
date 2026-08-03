/**
 * Section definitions for the approved Figma landing design.
 *
 * These mirror, field for field, the content that the locked components in
 * `src/components/landing/**` render. The markup for those components is fixed
 * (the client compares it against Figma), so each definition exists purely to
 * expose that component's *copy and imagery* to the admin editor.
 *
 * Several headings are split across differently-coloured spans in the design.
 * Those are modelled as one field per span rather than a single string, so the
 * two-tone treatment survives editing. `defaultContent` is the design's own
 * wording, which keeps a freshly-added section visually identical to Figma.
 *
 * Client-safe (no Prisma, no Zod) — see ./sections.ts.
 */

import type { SectionDefinition } from "./sections";

const SERVICE_CARD_COPY =
  "Aperiam eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo nemo.";

const ABOUT_CARD_COPY =
  "Dolorem ipsum quia dolor sit amet consectetur adipisci velit sed quia non numquam eius modi tempora incidunt ut labore et dolore.";

const TESTIMONIAL_QUOTE =
  "“Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae.”";

export const LANDING_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  LANDING_HERO: {
    type: "LANDING_HERO",
    label: "Landing — Hero",
    description: "Gradient hero: eyebrow, two-line headline, blurb, and one button.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "titleLine1",
        label: "Headline — line 1",
        type: "text",
        help: "The design breaks the headline across exactly two lines.",
      },
      { key: "titleLine2", label: "Headline — line 2", type: "text" },
      { key: "descriptionLine1", label: "Description — line 1", type: "textarea" },
      { key: "descriptionLine2", label: "Description — line 2", type: "textarea" },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "text" },
    ],
    defaultContent: {
      eyebrow: "Corporate Services",
      titleLine1: "Expert Assistance",
      titleLine2: "for Business",
      descriptionLine1: "Sed ut perspiciatis unde omnis iste natus sit voluptatem",
      descriptionLine2: "accusantium doloremque laudantium.",
      ctaLabel: "Learn More",
      ctaHref: "#",
    },
  },

  LANDING_SERVICES: {
    type: "LANDING_SERVICES",
    label: "Landing — Services",
    description: "Overlapping banner, two-tone heading, and the alternating 8-cell service grid.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image" },
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "headingDark1",
        label: "Heading — line 1 (dark)",
        type: "text",
        help: "Line 1 renders as dark text followed by muted text; keep the trailing space.",
      },
      { key: "headingMuted1", label: "Heading — line 1 (muted)", type: "text" },
      {
        key: "headingMuted2",
        label: "Heading — line 2 (muted)",
        type: "text",
        help: "Line 2 renders as muted text followed by dark text; keep the leading space.",
      },
      { key: "headingDark2", label: "Heading — line 2 (dark)", type: "text" },
      {
        key: "cardDescription",
        label: "Card description",
        type: "textarea",
        help: "Shared by every text cell in the grid.",
      },
      { key: "cardLinkLabel", label: "Card link label", type: "text" },
      {
        key: "cells",
        label: "Grid cells",
        type: "repeater",
        itemLabel: "Cell",
        fields: [
          {
            key: "kind",
            label: "Kind (image or text)",
            type: "text",
            placeholder: "image",
          },
          { key: "title", label: "Title (text cells)", type: "text" },
          { key: "image", label: "Photo (image cells)", type: "image" },
          { key: "href", label: "Link (text cells)", type: "text" },
        ],
      },
      { key: "ctaLabel", label: "Footer button label", type: "text" },
      { key: "ctaHref", label: "Footer button link", type: "text" },
    ],
    defaultContent: {
      bannerImage: "/brand/services/services-banner.jpg",
      eyebrow: "Our services",
      headingDark1: "Discover our ",
      headingMuted1: "industry",
      headingMuted2: "leading",
      headingDark2: " agency",
      cardDescription: SERVICE_CARD_COPY,
      cardLinkLabel: "Learn More",
      cells: [
        { kind: "image", image: "/brand/services/content-creation.jpg", title: "", href: "" },
        { kind: "text", title: "Content Creation", image: "", href: "#" },
        { kind: "image", image: "/brand/services/data-analysis.jpg", title: "", href: "" },
        { kind: "text", title: "Data Analysis", image: "", href: "#" },
        { kind: "text", title: "Product Design", image: "", href: "#" },
        { kind: "image", image: "/brand/services/product-design.jpg", title: "", href: "" },
        { kind: "text", title: "Risk Assessment", image: "", href: "#" },
        { kind: "image", image: "/brand/services/risk-assessment.jpg", title: "", href: "" },
      ],
      ctaLabel: "View All Services",
      ctaHref: "#",
    },
  },

  LANDING_ABOUT: {
    type: "LANDING_ABOUT",
    label: "Landing — About",
    description: "Two-tone heading, signed testimonial from a named person, and three numbered cards.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "headingMuted",
        label: "Heading — muted lead",
        type: "text",
        help: "Rendered muted, then joined to the dark text below by a space.",
      },
      { key: "headingDark1", label: "Heading — line 1 (dark)", type: "text" },
      { key: "headingDark2", label: "Heading — line 2 (dark)", type: "text" },
      { key: "headingDark3", label: "Heading — line 3 (dark)", type: "text" },
      { key: "personImage", label: "Person photo", type: "image" },
      {
        key: "personImageAlt",
        label: "Person photo alt text",
        type: "text",
        help: "Describes the photo for screen readers — the displayed name is styled in caps.",
      },
      { key: "personName", label: "Person name", type: "text" },
      { key: "personRole", label: "Person role", type: "text" },
      { key: "quote", label: "Pull quote", type: "textarea" },
      { key: "signatureImage", label: "Signature image", type: "image" },
      {
        key: "cardDescription",
        label: "Card description",
        type: "textarea",
        help: "Shared by all three cards.",
      },
      {
        key: "cards",
        label: "Cards",
        type: "repeater",
        itemLabel: "Card",
        fields: [
          { key: "number", label: "Number", type: "text", placeholder: "01" },
          { key: "title", label: "Title", type: "text" },
          { key: "icon", label: "Icon", type: "image" },
        ],
      },
    ],
    defaultContent: {
      eyebrow: "About company",
      headingMuted: "Experts in",
      headingDark1: "legal",
      headingDark2: "strategy and",
      headingDark3: "advocacy",
      personImage: "/brand/about/jack-wade.jpg",
      personImageAlt: "Jack Wade",
      personName: "JACK WADE",
      personRole: "HR MANAGER",
      quote: "“A Tradition rooted in the future of work”",
      signatureImage: "/brand/about/signature.png",
      cardDescription: ABOUT_CARD_COPY,
      cards: [
        { number: "01", icon: "/brand/about/icon-industry-experience.png", title: "Industry experience" },
        { number: "02", icon: "/brand/about/icon-tailored-services.png", title: "Tailored services" },
        { number: "03", icon: "/brand/about/icon-quality-assurance.png", title: "Quality assurance" },
      ],
    },
  },

  LANDING_LOGO_STRIP: {
    type: "LANDING_LOGO_STRIP",
    label: "Landing — Logo Strip",
    description: "The blue band of client logos.",
    fields: [
      {
        key: "logos",
        label: "Logos",
        type: "repeater",
        itemLabel: "Logo",
        fields: [
          { key: "image", label: "Logo", type: "image" },
          { key: "alt", label: "Company name", type: "text" },
          {
            key: "width",
            label: "Intrinsic width (px)",
            type: "text",
            placeholder: "160",
          },
        ],
      },
    ],
    defaultContent: {
      logos: [
        { image: "/brand/logos/logo-2.png", alt: "Catalog", width: "160" },
        { image: "/brand/logos/logo-3.png", alt: "Capsule", width: "165" },
        { image: "/brand/logos/logo-4.png", alt: "Spherule", width: "166" },
        { image: "/brand/logos/logo-5.png", alt: "Sisyphus", width: "169" },
        { image: "/brand/logos/logo-6.png", alt: "Segment", width: "177" },
        { image: "/brand/logos/logo-7.png", alt: "Layers", width: "146" },
      ],
    },
  },

  LANDING_TESTIMONIALS: {
    type: "LANDING_TESTIMONIALS",
    label: "Landing — Testimonials",
    description: "World-map backdrop, two portrait testimonial cards, and a footnote line.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headingDark", label: "Heading — line 1 (dark)", type: "text" },
      { key: "headingMuted", label: "Heading — line 2 (muted)", type: "text" },
      {
        key: "quote",
        label: "Quote",
        type: "textarea",
        help: "Shared by both cards in the approved design.",
      },
      {
        key: "items",
        label: "Testimonials",
        type: "repeater",
        itemLabel: "Testimonial",
        fields: [
          { key: "photo", label: "Photo", type: "image" },
          { key: "name", label: "Name", type: "text" },
          { key: "role", label: "Role", type: "text" },
        ],
      },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "text" },
      {
        key: "footnotePre",
        label: "Footnote — before highlight",
        type: "text",
        help: "Keep the trailing space; the middle part renders in brand blue.",
      },
      { key: "footnoteHighlight", label: "Footnote — highlight", type: "text" },
      { key: "footnotePost", label: "Footnote — after highlight", type: "text" },
    ],
    defaultContent: {
      eyebrow: "Testimonials",
      headingDark: "See what our clients",
      headingMuted: "think of us",
      quote: TESTIMONIAL_QUOTE,
      items: [
        { photo: "/brand/testimonials/james-whitfield.jpg", name: "James Whitfield", role: "Software Engineer" },
        { photo: "/brand/testimonials/lisa-carson.jpg", name: "Lisa Carson", role: "Marketing Director" },
      ],
      ctaLabel: "View All Reviews",
      ctaHref: "#",
      footnotePre: "Over ",
      footnoteHighlight: "150 businesses",
      footnotePost: " rely on us",
    },
  },

  LANDING_TEAM: {
    type: "LANDING_TEAM",
    label: "Landing — Team",
    description: "Circular team portraits on the blue photo background, ending in a recruiting tile.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headingLine1", label: "Heading — line 1", type: "text" },
      { key: "headingMuted", label: "Heading — line 2 (muted)", type: "text" },
      {
        key: "members",
        label: "Team members",
        type: "repeater",
        itemLabel: "Member",
        fields: [
          { key: "photo", label: "Photo", type: "image" },
          { key: "name", label: "Name", type: "text" },
          { key: "role", label: "Role", type: "text" },
        ],
      },
      { key: "ctaLabel", label: "Recruiting tile label", type: "text" },
      { key: "ctaHref", label: "Recruiting tile link", type: "text" },
    ],
    defaultContent: {
      eyebrow: "Team members",
      headingLine1: "The people behind",
      headingMuted: "our success",
      members: [
        { photo: "/brand/team/jack-doyle.jpg", name: "Jack Doyle", role: "Sales Manager" },
        { photo: "/brand/team/richard-carter.jpg", name: "Richard Carter", role: "HR Specialist" },
        { photo: "/brand/team/emily-scott.jpg", name: "Emily Scott", role: "Operations Director" },
        { photo: "/brand/team/jessica-lane.jpg", name: "Jessica Lane", role: "Account Manager" },
        { photo: "/brand/team/sophia-reed.jpg", name: "Sophia Reed", role: "Financial Analyst" },
        { photo: "/brand/team/robert-chandler.jpg", name: "Robert Chandler", role: "Business Analyst" },
        { photo: "/brand/team/rachel-boyd.jpg", name: "Rachel Boyd", role: "HR Specialist" },
        { photo: "/brand/team/william-fletcher.jpg", name: "William Fletcher", role: "Account Manager" },
        { photo: "/brand/team/david-chen.jpg", name: "David Chen", role: "Project Manager" },
      ],
      ctaLabel: "Work With Us",
      ctaHref: "#",
    },
  },
};
