/**
 * Section definitions for the approved Figma /features design.
 *
 * Same contract as ./landing-sections.ts. One deliberate exclusion: the feature
 * rows carry per-row *layout* values in code (column gap, section padding,
 * figure clamping, and which side the image sits on). Those are Figma
 * decisions, not content — exposing them would let an editor break the
 * pixel-perfect layout — so only the copy and imagery are managed here and the
 * layout is zipped back on by index in the component.
 *
 * Client-safe (no Prisma, no Zod).
 */

import type { SectionDefinition } from "./sections";

const ROW_BODY_COPY =
  "Let AI analyze and rank applicants based on qualifications, experience, and skills, ensuring you focus on the most promising candidates first.";

const CARD_COPY =
  "Empowering you to make informed hiring decisions and stay ahead of the competition.";

export const FEATURES_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  FEATURES_HERO: {
    type: "FEATURES_HERO",
    label: "Features — Hero",
    description: "Centred two-line headline and a three-line blurb.",
    fields: [
      { key: "titleLine1", label: "Headline — line 1", type: "text" },
      {
        key: "titleLine2",
        label: "Headline — line 2",
        type: "text",
        help: "The break only applies on large screens; the text reflows below that.",
      },
      { key: "descriptionLine1", label: "Description — line 1", type: "textarea" },
      { key: "descriptionLine2", label: "Description — line 2", type: "textarea" },
      { key: "descriptionLine3", label: "Description — line 3", type: "textarea" },
    ],
    defaultContent: {
      titleLine1: "AI-Powered features",
      titleLine2: "from the future.",
      descriptionLine1: "Hirevision is utilized by numerous businesses, institutions, and",
      descriptionLine2: "recruiters to significantly enhance their screening and",
      descriptionLine3: "recruitment procedures.",
    },
  },

  FEATURES_ROWS: {
    type: "FEATURES_ROWS",
    label: "Features — Alternating Rows",
    description:
      "Four image/copy rows. Layout (side, spacing) is fixed by the design; only copy and images are editable.",
    fields: [
      { key: "eyebrow", label: "Row eyebrow", type: "text" },
      {
        key: "bodyCopy",
        label: "Row description",
        type: "textarea",
        help: "Shared by every row in the approved design.",
      },
      { key: "ctaLabel", label: "Row button label", type: "text" },
      { key: "ctaHref", label: "Row button link", type: "text" },
      {
        key: "rows",
        label: "Rows",
        type: "repeater",
        itemLabel: "Row",
        fields: [
          { key: "titleLine1", label: "Title — line 1", type: "text" },
          { key: "titleLine2", label: "Title — line 2", type: "text" },
          { key: "image", label: "Image", type: "image" },
          { key: "alt", label: "Image alt text", type: "text" },
        ],
      },
    ],
    defaultContent: {
      eyebrow: "FEATURE",
      bodyCopy: ROW_BODY_COPY,
      ctaLabel: "Request demo",
      ctaHref: "/contact",
      rows: [
        {
          titleLine1: "Make Data-Driven",
          titleLine2: "Decisions",
          image: "/brand/features/feature-data-driven.jpg",
          alt: "Colleagues reviewing printed performance charts around a table",
        },
        {
          titleLine1: "Simplify Your Hiring",
          titleLine2: "Process",
          image: "/brand/features/feature-simplify-hiring.jpg",
          alt: "Man working thoughtfully at a laptop by an office window",
        },
        {
          titleLine1: "Stay Ahead in your",
          titleLine2: "Hiring goals",
          image: "/brand/features/feature-stay-ahead.jpg",
          alt: "Hiring team collaborating around a desk",
        },
        {
          titleLine1: "AI-Powered Talent",
          titleLine2: "Sourcing",
          image: "/brand/features/feature-talent-sourcing.jpg",
          alt: "Candidate speaking with an interviewer",
        },
      ],
    },
  },

  FEATURES_GRID: {
    type: "FEATURES_GRID",
    label: "Features — Card Grid",
    description: "Six icon cards under a two-line heading.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "titleLine1", label: "Title — line 1", type: "text" },
      { key: "titleLine2", label: "Title — line 2", type: "text" },
      {
        key: "cardCopy",
        label: "Card description",
        type: "textarea",
        help: "Shared by all six cards.",
      },
      {
        key: "cards",
        label: "Cards",
        type: "repeater",
        itemLabel: "Card",
        fields: [
          { key: "title", label: "Title", type: "text" },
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
      titleLine1: "Powerful features",
      titleLine2: "tailored to your needs",
      cardCopy: CARD_COPY,
      // Each glyph is exported at the exact size Figma insets it to inside the
      // 40px icon slot, so it renders at its intrinsic size rather than stretched.
      cards: [
        { title: "Find Your Perfect Fit", icon: "/brand/features/icon-perfect-fit.svg", width: "32.5", height: "32.5" },
        { title: "Hire Globally with Ease", icon: "/brand/features/icon-hire-globally.svg", width: "32.5", height: "32.5" },
        { title: "Make Data-Driven Decisions", icon: "/brand/features/icon-data-driven.svg", width: "30", height: "33.75" },
        { title: "Simplify Your Hiring Process", icon: "/brand/features/icon-simplify-hiring.svg", width: "30.01", height: "33.82" },
        { title: "Tailored to Your Needs", icon: "/brand/features/icon-tailored.svg", width: "30.15", height: "30.15" },
        { title: "Focus on the Best Fits", icon: "/brand/features/icon-best-fits.svg", width: "32.5", height: "31.25" },
      ],
    },
  },

  FEATURES_CTA: {
    type: "FEATURES_CTA",
    label: "Features — Closing CTA",
    description:
      "Full-width image panel with a three-line heading. Shared by /features, /pricing, /contact and /product-features.",
    fields: [
      { key: "titleLine1", label: "Heading — line 1", type: "text" },
      { key: "titleLine2", label: "Heading — line 2", type: "text" },
      { key: "titleLine3", label: "Heading — line 3", type: "text" },
      { key: "descriptionLine1", label: "Description — line 1", type: "textarea" },
      { key: "descriptionLine2", label: "Description — line 2", type: "textarea" },
      { key: "descriptionLine3", label: "Description — line 3", type: "textarea" },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "text" },
    ],
    defaultContent: {
      titleLine1: "Make a lasting",
      titleLine2: "impression with",
      titleLine3: "Hirevision",
      descriptionLine1: "Discover why hiring managers prefer Hirevision over the competition",
      descriptionLine2: "and what makes it the easiest, most powerful video interviewing",
      descriptionLine3: "platform on the marke",
      ctaLabel: "Duplicate in Framer",
      ctaHref: "#",
    },
  },
};
