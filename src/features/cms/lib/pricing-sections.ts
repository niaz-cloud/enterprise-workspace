/**
 * Section definitions for the approved Figma /pricing design.
 *
 * Same contract as ./landing-sections.ts: the markup in `src/components/pricing/**`
 * is fixed, and each definition exposes only that component's copy and imagery.
 * `defaultContent` reproduces the approved page exactly.
 *
 * Client-safe (no Prisma, no Zod).
 */

import type { SectionDefinition } from "./sections";

/**
 * The approved design shows one shared answer under all four questions. It is
 * seeded per-item rather than as a single field so the copy can be corrected
 * question by question without a code change.
 */
const SHARED_FAQ_ANSWER =
  "All individual Framer subscriptions have been grandfathered into a Pro plan at your existing rate. If you were on a Small Team plan, then all 5 seats have been converted over to Pro seats at your existing rate. Regardless of your subscription plan, all new paid editors that you add to your subscription will be billed at the new plan rates.";

const TESTIMONIAL_QUOTE =
  "“Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae.”";

export const PRICING_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  PRICING_HERO: {
    type: "PRICING_HERO",
    label: "Pricing — Hero",
    description: "Pill, two-line headline, and a one-line blurb.",
    fields: [
      { key: "pill", label: "Pill", type: "text" },
      { key: "titleLine1", label: "Headline — line 1", type: "text" },
      { key: "titleLine2", label: "Headline — line 2", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
    defaultContent: {
      pill: "PRICING",
      titleLine1: "Pick a plan,",
      titleLine2: "start free.",
      description: "Choose your ideal plan. No obligation, cancel anytime.",
    },
  },

  PRICING_PLANS: {
    type: "PRICING_PLANS",
    label: "Pricing — Plans",
    description: "The three pricing cards. The middle card uses the dark treatment.",
    fields: [
      { key: "includedLabel", label: "\"What's included\" label", type: "text" },
      { key: "ctaLabel", label: "Card button label", type: "text" },
      { key: "ctaHref", label: "Card button link", type: "text" },
      { key: "priceSuffix", label: "Price suffix", type: "text" },
      {
        key: "plans",
        label: "Plans",
        type: "repeater",
        itemLabel: "Plan",
        fields: [
          { key: "badge", label: "Badge", type: "text", placeholder: "STARTER" },
          { key: "price", label: "Price", type: "text", placeholder: "$19" },
          {
            key: "features",
            label: "Features (one per line)",
            type: "textarea",
            placeholder: "For individuals",
          },
          {
            key: "variant",
            label: "Style (light or dark)",
            type: "text",
            placeholder: "light",
          },
        ],
      },
    ],
    defaultContent: {
      includedLabel: "What’s included:",
      ctaLabel: "Get Started",
      ctaHref: "/contact",
      priceSuffix: "/mo",
      plans: [
        {
          badge: "STARTER",
          price: "$19",
          variant: "light",
          features:
            "For individuals\n1,000 API Calls/month\nEmail customer support\nStorage 500MB\nAI Models: 5/month",
        },
        {
          badge: "PRO",
          price: "$29",
          variant: "dark",
          features:
            "2-10 Members\n10,000 API Calls/month\nChat customer support\nStorage 1GB\nAI Models: 15/month",
        },
        {
          badge: "TEAM",
          price: "$49",
          variant: "light",
          features:
            "10+ Members\n100,000 API Calls/month\nPhone customer support\nStorage 5GB\nAI Models: 25/month",
        },
      ],
    },
  },

  PRICING_FAQ: {
    type: "PRICING_FAQ",
    label: "Pricing — FAQ",
    description: "Accordion of questions. Also used on the contact page.",
    fields: [
      { key: "pill", label: "Pill", type: "text" },
      { key: "title", label: "Title", type: "text" },
      {
        key: "items",
        label: "Questions",
        type: "repeater",
        itemLabel: "Question",
        fields: [
          { key: "question", label: "Question", type: "text" },
          { key: "answer", label: "Answer", type: "textarea" },
        ],
      },
    ],
    defaultContent: {
      pill: "FAQ",
      title: "We’ve got you covered",
      items: [
        { question: "Does this app offer a free trial period?", answer: SHARED_FAQ_ANSWER },
        { question: "What payment methods do you offer?", answer: SHARED_FAQ_ANSWER },
        { question: "How much does a subscription cost?", answer: SHARED_FAQ_ANSWER },
        { question: "What is your refund policy?", answer: SHARED_FAQ_ANSWER },
      ],
    },
  },

  PRICING_TESTIMONIALS: {
    type: "PRICING_TESTIMONIALS",
    label: "Pricing — Testimonials",
    description: "Two portrait testimonial cards above a text link.",
    fields: [
      { key: "pill", label: "Pill", type: "text" },
      {
        key: "headingDark",
        label: "Heading — dark part",
        type: "text",
        help: "Keep the trailing space; the second part renders in the muted tone.",
      },
      { key: "headingMuted", label: "Heading — muted part", type: "text" },
      { key: "quote", label: "Quote", type: "textarea", help: "Shared by both cards." },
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
      { key: "linkLabel", label: "Link label", type: "text" },
      { key: "linkHref", label: "Link URL", type: "text" },
    ],
    defaultContent: {
      pill: "TESTIMONIALS",
      headingDark: "See what our clients ",
      headingMuted: "think of us",
      quote: TESTIMONIAL_QUOTE,
      items: [
        { photo: "/brand/testimonials/james-whitfield.jpg", name: "James Whitfield", role: "Software Engineer" },
        { photo: "/brand/testimonials/lisa-carson.jpg", name: "Lisa Carson", role: "Marketing Director" },
      ],
      linkLabel: "Read all stories",
      linkHref: "#",
    },
  },

  PRICING_SUPPORT_CTA: {
    type: "PRICING_SUPPORT_CTA",
    label: "Pricing — Support CTA",
    description: "The grey panel with a single gradient button.",
    fields: [
      { key: "title", label: "Title", type: "textarea" },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "text" },
    ],
    defaultContent: {
      title: "Not finding what your’re looking for?",
      ctaLabel: "Contact Sales",
      ctaHref: "/contact",
    },
  },
};
