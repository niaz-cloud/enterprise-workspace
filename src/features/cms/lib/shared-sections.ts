import type { SectionDefinition } from "./sections";

const FAQ_ANSWER =
  "We offer flexible plans designed to support teams at every stage. Contact our team if you need help choosing the right option for your organization.";

export const SHARED_SECTION_DEFINITIONS: Record<string, SectionDefinition> = {
  LANDING_HEADER: {
    type: "LANDING_HEADER",
    label: "Site — Header",
    description: "Logo, primary navigation, and the right-hand action in the approved header.",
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
          { key: "href", label: "Link", type: "text" },
        ],
      },
      { key: "ctaLabel", label: "Action label", type: "text" },
      { key: "ctaHref", label: "Action link", type: "text" },
    ],
    defaultContent: {
      logo: "/brand/midvoy-logo.svg",
      logoAlt: "Midvoy",
      navLinks: [
        { label: "Features", href: "/features" },
        { label: "Pricing", href: "/pricing" },
        { label: "Contact", href: "/contact" },
        { label: "Blog", href: "/blog" },
      ],
      ctaLabel: "Duplicate in Framer",
      ctaHref: "#",
    },
  },
  LANDING_FOOTER: {
    type: "LANDING_FOOTER",
    label: "Site — Footer",
    description: "Logo, tagline, link columns, copyright, and legal links in the approved footer.",
    fields: [
      { key: "logo", label: "Logo", type: "image" },
      { key: "logoAlt", label: "Logo alt text", type: "text" },
      { key: "tagline", label: "Tagline", type: "textarea" },
      {
        key: "productLinks",
        label: "Product links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "href", label: "Link", type: "text" },
        ],
      },
      { key: "resourcesTitle", label: "Resources heading", type: "text" },
      {
        key: "resourcesLinks",
        label: "Resource links",
        type: "repeater",
        itemLabel: "Link",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "href", label: "Link", type: "text" },
        ],
      },
      { key: "companyTitle", label: "Company heading", type: "text" },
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
      { key: "copyright", label: "Copyright", type: "text" },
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
      tagline: "Significantly enhance your screening and recruitment procedures.",
      productLinks: [
        { label: "Product", href: "#" },
        { label: "Features", href: "#" },
        { label: "Pricing", href: "#" },
        { label: "Use case", href: "#" },
        { label: "Community", href: "#" },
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
      copyright: "Midvoy • Copyright © 2023",
      legalLinks: [
        { label: "Terms of service", href: "#" },
        { label: "Privacy policy", href: "#" },
      ],
    },
  },
  CONTACT_HELP: {
    type: "CONTACT_HELP",
    label: "Contact — Help cards",
    description: "Introductory heading and two support cards.",
    fields: [
      { key: "title", label: "Heading", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "cards",
        label: "Help cards",
        type: "repeater",
        itemLabel: "Card",
        fields: [
          { key: "icon", label: "Icon", type: "image" },
          { key: "title", label: "Title", type: "text" },
          { key: "body", label: "Description", type: "textarea" },
          { key: "cta", label: "Button label", type: "text" },
          { key: "href", label: "Button link", type: "text" },
        ],
      },
    ],
    defaultContent: {
      title: "Get help quickly",
      description: "Feel free to reach out or access our documentation whenever you need immediate assistance.",
      cards: [
        {
          icon: "/brand/contact/icon-docs.svg",
          title: "Read the docs",
          body: "Looking for detailed information about our AI-powered hiring solutions and how they can benefit your company? Our comprehensive documentation is available to guide you through the process and answer your questions.",
          cta: "Read documentation",
          href: "/contact",
        },
        {
          icon: "/brand/contact/icon-ticket.svg",
          title: "Submit a Ticket",
          body: "If you require immediate support or have a specific query, our ticket system is the perfect way to get in touch with our expert team. Submit a ticket, and we'll prioritize your request to provide prompt assistance.",
          cta: "Open ticket",
          href: "/contact",
        },
      ],
    },
  },
  CONTACT_HERO: {
    type: "CONTACT_HERO",
    label: "Contact — Form",
    description: "Contact heading, description, field placeholders, and submit label.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Heading", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "namePlaceholder", label: "Name placeholder", type: "text" },
      { key: "emailPlaceholder", label: "Email placeholder", type: "text" },
      { key: "messagePlaceholder", label: "Message placeholder", type: "text" },
      { key: "submitLabel", label: "Submit label", type: "text" },
    ],
    defaultContent: {
      eyebrow: "CONTACT",
      title: "Here to help",
      description: "Have a question, suggestion, or just want to learn more about our innovative AI-powered hiring solutions? Get in touch!",
      namePlaceholder: "Name",
      emailPlaceholder: "Email",
      messagePlaceholder: "Message",
      submitLabel: "Send message",
    },
  },
  BLOG_HERO: {
    type: "BLOG_HERO",
    label: "Blog — Hero",
    description: "Blog eyebrow, heading, and introduction.",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Heading", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
    defaultContent: {
      eyebrow: "BLOG",
      title: "Learn and grow",
      description: "Here are all our essential tips to empower you to embark on your entrepreneurial journey.",
    },
  },
  BLOG_NEWSLETTER: {
    type: "BLOG_NEWSLETTER",
    label: "Blog — Newsletter",
    description: "Newsletter heading, copy, email placeholder, and submit label.",
    fields: [
      { key: "titleLine1", label: "Heading line 1", type: "text" },
      { key: "titleLine2", label: "Heading line 2", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "placeholder", label: "Email placeholder", type: "text" },
      { key: "submitLabel", label: "Submit label", type: "text" },
    ],
    defaultContent: {
      titleLine1: "Subscribe to our",
      titleLine2: "newsletter",
      description: "Stay updated with the latest news, trends, and insights in the world of AI and technology by subscribing to our newsletter.",
      placeholder: "your@email.com",
      submitLabel: "Subscribe",
    },
  },
  BLOG_POST_GRID: {
    type: "BLOG_POST_GRID",
    label: "Blog — Featured post grid",
    description: "The six published post slugs shown in the approved Figma grid, in display order.",
    fields: [
      {
        key: "posts",
        label: "Post slots",
        type: "repeater",
        itemLabel: "Post",
        fields: [{ key: "slug", label: "Published post slug", type: "text" }],
      },
    ],
    defaultContent: {
      posts: [
        { slug: "what-is-cac-and-how-do-i-calculate-it" },
        { slug: "how-you-can-use-recurring-revenue-financing-for-faster-growth-without-dilution" },
        { slug: "announcing-slanga-is-20m-in-funding" },
        { slug: "announcing-slanga-is-20m-in-funding-innovation" },
        { slug: "building-a-navigation-component-with-variables" },
        { slug: "how-to-create-an-effective-design-portfolio" },
      ],
    },
  },
  CONTACT_FAQ: {
    type: "CONTACT_FAQ",
    label: "Contact — FAQ",
    description: "Contact-page FAQ using the approved pricing FAQ layout.",
    fields: [
      { key: "pill", label: "Pill", type: "text" },
      { key: "title", label: "Heading", type: "text" },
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
        { question: "Does this app offer a free trial period?", answer: FAQ_ANSWER },
        { question: "What payment methods do you offer?", answer: FAQ_ANSWER },
        { question: "How much does a subscription cost?", answer: FAQ_ANSWER },
        { question: "What is your refund policy?", answer: FAQ_ANSWER },
      ],
    },
  },
};
