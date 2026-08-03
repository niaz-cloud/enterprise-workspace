/**
 * Section definitions for the approved Figma /landing-page-2 design.
 *
 * Same contract as ./landing-sections.ts: these mirror, field for field, the
 * copy and imagery rendered by the locked components in
 * `src/components/landing-page-2/**`. The markup there is compared against
 * Figma and cannot change, so nothing structural is exposed here.
 *
 * Where the design splits a heading across two differently-coloured spans, each
 * span is its own field and the joining space lives in the value — keep it when
 * editing or the two words will run together.
 *
 * Client-safe (no Prisma, no Zod).
 */

import type { SectionDefinition } from "./sections";

const SERVICES_INTRO =
  "Access high-caliber tech talent that integrates seamlessly into your product culture—giving you the momentum to ship faster while maximizing your engineering budget.";

export const LANDING_PAGE_2_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  LP2_HERO: {
    type: "LP2_HERO",
    label: "Landing 2 — Hero",
    description: "Gradient hero: eyebrow, two-line headline, and the supporting line on the right.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "titleLine1",
        label: "Headline — line 1",
        type: "text",
        help: "The design breaks the headline across exactly two lines.",
      },
      { key: "titleLine2", label: "Headline — line 2", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
    defaultContent: {
      eyebrow: "Specialized Services",
      titleLine1: "Scale Your",
      titleLine2: "Engineering Capabilities Effortlessly",
      description:
        "And we successfully provide services and teams from our development center to our clients.",
    },
  },

  LP2_SERVICES: {
    type: "LP2_SERVICES",
    label: "Landing 2 — Services",
    description: "Overlapping banner, intro and button, two-tone heading, and the alternating 8-cell service grid.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image" },
      { key: "intro", label: "Intro paragraph", type: "textarea" },
      { key: "ctaLabel", label: "Intro button label", type: "text" },
      { key: "ctaHref", label: "Intro button link", type: "text" },
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      {
        key: "headingMuted",
        label: "Heading — muted lead",
        type: "text",
      },
      {
        key: "headingDark",
        label: "Heading — dark tail",
        type: "text",
        help: "Keep the leading space; it separates the two halves of the heading.",
      },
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
          { key: "description", label: "Description (text cells)", type: "textarea" },
          { key: "image", label: "Photo (image cells)", type: "image" },
          { key: "href", label: "Link (text cells)", type: "text" },
        ],
      },
      { key: "cardLinkLabel", label: "Card link label", type: "text" },
      { key: "footerCtaLabel", label: "Footer button label", type: "text" },
      { key: "footerCtaHref", label: "Footer button link", type: "text" },
    ],
    defaultContent: {
      bannerImage: "/brand/services/services-banner.jpg",
      intro: SERVICES_INTRO,
      ctaLabel: "Get Started",
      ctaHref: "/contact",
      eyebrow: "Our services",
      headingMuted: "How Can",
      headingDark: " We Help?",
      // Figma alternates photo / copy across two rows of four 322.67 × 371px cells.
      cells: [
        { kind: "image", title: "", description: "", image: "/brand/services/content-creation.jpg", href: "" },
        {
          kind: "text",
          title: "Full-Stack Engineering",
          description:
            "Comprehensive front and backend talent to turn ideas into scalable, production-ready code.",
          image: "",
          href: "#",
        },
        { kind: "image", title: "", description: "", image: "/brand/landing-page-2/services-photo-1.jpg", href: "" },
        {
          kind: "text",
          title: "Frontend & Backend Teams",
          description:
            "Dedicated specialists who integrate into your stack to deliver seamless UI and resilient APIs.",
          image: "",
          href: "#",
        },
        {
          kind: "text",
          title: "Mobile App Development",
          description:
            "Cross-platform and native mobile experts focusing on performance, UX, and scalability.",
          image: "",
          href: "#",
        },
        { kind: "image", title: "", description: "", image: "/brand/landing-page-2/services-photo-2.jpg", href: "" },
        {
          kind: "text",
          title: "QA & DevOps",
          description:
            "Streamlined CI/CD pipelines, automated testing, and robust cloud infrastructure management.",
          image: "",
          href: "#",
        },
        { kind: "image", title: "", description: "", image: "/brand/services/risk-assessment.jpg", href: "" },
      ],
      cardLinkLabel: "Learn More",
      footerCtaLabel: "View All Services",
      footerCtaHref: "#",
    },
  },

  LP2_ABOUT: {
    type: "LP2_ABOUT",
    label: "Landing 2 — About",
    description: "Two-tone heading, signed pull quote from a named person, and three numbered cards.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headingMuted", label: "Heading — muted lead", type: "text" },
      { key: "headingDark", label: "Heading — dark tail", type: "text" },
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
        key: "cards",
        label: "Cards",
        type: "repeater",
        itemLabel: "Card",
        fields: [
          { key: "number", label: "Number", type: "text", placeholder: "01" },
          { key: "icon", label: "Icon", type: "image" },
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
        ],
      },
    ],
    defaultContent: {
      eyebrow: "About company",
      headingMuted: "Experts",
      headingDark: "at a lower cost?",
      personImage: "/brand/about/jack-wade.jpg",
      personImageAlt: "Jack Wade",
      personName: "JACK WADE",
      personRole: "HR MANAGER",
      quote: "“A new way to scale up”",
      signatureImage: "/brand/about/signature.png",
      cards: [
        {
          number: "01",
          icon: "/brand/about/icon-industry-experience.png",
          title: "Expert Solutions",
          description: "Diverse technical expertise tailored to your project requirements.",
        },
        {
          number: "02",
          icon: "/brand/about/icon-tailored-services.png",
          title: "Direct Integration",
          description: "Dedicated teams that function as a true extension of your in-house team.",
        },
        {
          number: "03",
          icon: "/brand/about/icon-quality-assurance.png",
          title: "Efficient Operations",
          description: "Streamlined processes that reduce development time and optimize cost efficiency.",
        },
      ],
    },
  },

  LP2_LOGO_STRIP: {
    type: "LP2_LOGO_STRIP",
    label: "Landing 2 — Logo Strip",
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
            placeholder: "180",
          },
          {
            key: "height",
            label: "Intrinsic height (px)",
            type: "text",
            placeholder: "43",
          },
        ],
      },
    ],
    defaultContent: {
      logos: [
        { image: "/brand/landing-page-2/logo-getright24.svg", alt: "Getright24", width: "180", height: "43" },
        { image: "/brand/landing-page-2/logo-berufsrakete.svg", alt: "berufsrakete", width: "277", height: "48" },
        { image: "/brand/landing-page-2/logo-pushrecruit.svg", alt: "PUSH!recruit", width: "176", height: "25" },
        { image: "/brand/landing-page-2/logo-bitnui.png", alt: "bitnui", width: "133", height: "40" },
      ],
    },
  },

  LP2_TESTIMONIALS: {
    type: "LP2_TESTIMONIALS",
    label: "Landing 2 — Testimonials",
    description: "World-map backdrop, two testimonial cards with their own headline and quote, and a footnote line.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "headingDark", label: "Heading — line 1 (dark)", type: "text" },
      { key: "headingMuted", label: "Heading — line 2 (muted)", type: "text" },
      { key: "worldMapImage", label: "World map backdrop", type: "image" },
      { key: "avatarBadgeImage", label: "Card avatar badge", type: "image" },
      {
        key: "items",
        label: "Testimonials",
        type: "repeater",
        itemLabel: "Testimonial",
        fields: [
          { key: "photo", label: "Photo", type: "image" },
          { key: "title", label: "Headline", type: "text" },
          {
            key: "quote",
            label: "Quote",
            type: "textarea",
            placeholder: "Typed without quotation marks — the design adds them.",
          },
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
      {
        key: "footnotePost",
        label: "Footnote — after highlight",
        type: "text",
        help: "Keep the leading space.",
      },
    ],
    defaultContent: {
      eyebrow: "Testimonials",
      headingDark: "See what our clients",
      headingMuted: "think of us",
      worldMapImage: "/brand/landing-page-2/testimonials-worldmap.png",
      avatarBadgeImage: "/brand/landing-page-2/testimonials-avatar-badge.png",
      items: [
        {
          photo: "/brand/testimonials/james-whitfield.jpg",
          title: "Unlocking Success: Miros' Journey With Cefalo",
          quote: "We truly felt Cefalo heard us and matched our technical requirements to perfection.",
          name: "James Whitfield",
          role: "Software Engineer",
        },
        {
          photo: "/brand/testimonials/lisa-carson.jpg",
          title: "Prokom Strengthens Capacity with Cefalo's External Developers",
          quote: "Gaining quick access to the right qualifications for the project.",
          name: "Lisa Carson",
          role: "Marketing Director",
        },
      ],
      ctaLabel: "View All Reviews",
      ctaHref: "#",
      footnotePre: "Over ",
      footnoteHighlight: "150 businesses",
      footnotePost: " rely on us",
    },
  },

  LP2_TEAM: {
    type: "LP2_TEAM",
    label: "Landing 2 — Team",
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
        { photo: "/brand/team/jack-doyle.jpg", name: "Tor A. Doyle", role: "Chief Officer" },
        { photo: "/brand/team/richard-carter.jpg", name: "Michael Carter", role: "VP Products" },
        { photo: "/brand/team/emily-scott.jpg", name: "Emily Scott", role: "Director & Founder" },
        { photo: "/brand/team/jessica-lane.jpg", name: "Sandra Luna", role: "Senior Manager" },
        { photo: "/brand/team/sophia-reed.jpg", name: "Sophia Reed", role: "Talent Advisor" },
        { photo: "/brand/team/robert-chandler.jpg", name: "Robert Chandler", role: "Lead Strategist" },
        { photo: "/brand/team/rachel-boyd.jpg", name: "Rachel Meyer", role: "HR Specialist" },
        { photo: "/brand/team/william-fletcher.jpg", name: "William Moreno", role: "Account Manager" },
        { photo: "/brand/team/david-chen.jpg", name: "David Pratt", role: "Project Director" },
      ],
      ctaLabel: "Work With Us",
      ctaHref: "#",
    },
  },
};
