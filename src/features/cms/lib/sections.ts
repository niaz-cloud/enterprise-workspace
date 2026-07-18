/**
 * Section registry. Each section type is described by a list of fields; this one
 * definition drives the admin editor form AND the content validation schema, so
 * adding a section type is a single declarative change. Client-safe (no Prisma,
 * no Zod) so the editor can import it directly.
 */

export type SectionScalarType = "text" | "textarea" | "richtext" | "list" | "image";

export type RepeaterSubField = {
  key: string;
  label: string;
  type: "text" | "textarea";
  placeholder?: string;
};

export type SectionField =
  | {
      key: string;
      label: string;
      type: SectionScalarType;
      placeholder?: string;
      help?: string;
    }
  | {
      key: string;
      label: string;
      type: "repeater";
      itemLabel: string;
      fields: RepeaterSubField[];
    };

export type SectionDefinition = {
  type: string;
  label: string;
  description: string;
  fields: SectionField[];
  defaultContent: Record<string, unknown>;
};

export const SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  HERO: {
    type: "HERO",
    label: "Hero",
    description: "Large headline, description, and call-to-action buttons.",
    fields: [
      { key: "badge", label: "Badge", type: "text" },
      { key: "title", label: "Headline", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "primaryLabel", label: "Primary button label", type: "text" },
      { key: "primaryHref", label: "Primary button link", type: "text" },
      { key: "secondaryLabel", label: "Secondary button label", type: "text" },
      { key: "secondaryHref", label: "Secondary button link", type: "text" },
      { key: "checks", label: "Highlights (one per line)", type: "list" },
    ],
    defaultContent: {
      badge: "",
      title: "Your headline here",
      description: "",
      primaryLabel: "Get started",
      primaryHref: "/contact",
      secondaryLabel: "",
      secondaryHref: "",
      checks: [],
    },
  },

  STAT_GRID: {
    type: "STAT_GRID",
    label: "Statistics",
    description: "A row of animated counters.",
    fields: [
      {
        key: "stats",
        label: "Statistics",
        type: "repeater",
        itemLabel: "Statistic",
        fields: [
          { key: "value", label: "Value", type: "text", placeholder: "50" },
          { key: "suffix", label: "Suffix", type: "text", placeholder: "+" },
          { key: "label", label: "Label", type: "text" },
        ],
      },
    ],
    defaultContent: { stats: [] },
  },

  LOGO_MARQUEE: {
    type: "LOGO_MARQUEE",
    label: "Logo Carousel",
    description: "A scrolling row of trust badges.",
    fields: [
      { key: "eyebrow", label: "Eyebrow text", type: "text" },
      { key: "items", label: "Labels (one per line)", type: "list" },
    ],
    defaultContent: { eyebrow: "", items: [] },
  },

  TECH_GRID: {
    type: "TECH_GRID",
    label: "Technology Grid",
    description: "A grid of technology badges.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "technologies", label: "Technologies (one per line)", type: "list" },
    ],
    defaultContent: { eyebrow: "", title: "", description: "", technologies: [] },
  },

  FEATURE_GRID: {
    type: "FEATURE_GRID",
    label: "Feature Grid",
    description: "A grid of feature cards.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "features",
        label: "Features",
        type: "repeater",
        itemLabel: "Feature",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
        ],
      },
    ],
    defaultContent: { eyebrow: "", title: "", description: "", features: [] },
  },

  CTA_BANNER: {
    type: "CTA_BANNER",
    label: "CTA Banner",
    description: "A centered call-to-action with buttons.",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "primaryLabel", label: "Primary button label", type: "text" },
      { key: "primaryHref", label: "Primary button link", type: "text" },
      { key: "secondaryLabel", label: "Secondary button label", type: "text" },
      { key: "secondaryHref", label: "Secondary button link", type: "text" },
    ],
    defaultContent: {
      title: "Ready to get started?",
      description: "",
      primaryLabel: "Contact us",
      primaryHref: "/contact",
      secondaryLabel: "",
      secondaryHref: "",
    },
  },

  RICH_TEXT: {
    type: "RICH_TEXT",
    label: "Text Block",
    description: "A titled block of body text.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "image", label: "Banner image", type: "image" },
      { key: "body", label: "Body", type: "richtext" },
    ],
    defaultContent: { eyebrow: "", title: "", image: "", body: "" },
  },

  PROCESS: {
    type: "PROCESS",
    label: "Process",
    description: "Numbered process steps.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "steps",
        label: "Steps",
        type: "repeater",
        itemLabel: "Step",
        fields: [
          { key: "title", label: "Title", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
        ],
      },
    ],
    defaultContent: { eyebrow: "", title: "", description: "", steps: [] },
  },

  FAQ: {
    type: "FAQ",
    label: "FAQ",
    description: "A list of question/answer accordions.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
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
    defaultContent: { eyebrow: "FAQ", title: "Frequently asked questions", items: [] },
  },

  TESTIMONIALS: {
    type: "TESTIMONIALS",
    label: "Testimonials",
    description: "Quotes from clients or candidates.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      {
        key: "items",
        label: "Testimonials",
        type: "repeater",
        itemLabel: "Testimonial",
        fields: [
          { key: "quote", label: "Quote", type: "textarea" },
          { key: "role", label: "Attribution", type: "text" },
          { key: "context", label: "Context", type: "text" },
        ],
      },
    ],
    defaultContent: { eyebrow: "Testimonials", title: "What clients say", items: [] },
  },
};

export const SECTION_TYPES = Object.keys(SECTION_DEFINITIONS);

export function getSectionDefinition(type: string): SectionDefinition | undefined {
  return SECTION_DEFINITIONS[type];
}

export function sectionLabel(type: string): string {
  return SECTION_DEFINITIONS[type]?.label ?? type;
}
