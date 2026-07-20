/**
 * Primary site navigation.
 *
 * Navigation is part of this product's design system and brand identity — it
 * changes very rarely — so it is configuration-driven rather than stored in the
 * database. Edit this file to change the header menu; no CMS or migration
 * needed. (Footer links, by contrast, are content and remain CMS-managed.)
 *
 * The structure below drives BOTH the desktop mega-menu and the mobile
 * slide-out accordion from a single source of truth. Every href points at an
 * existing route — no page URLs changed. Service links deep-link to the
 * anchored accordion items on /services (e.g. /services#web-development).
 */

import {
  Building2,
  Trophy,
  Cpu,
  Newspaper,
  BookOpen,
  Megaphone,
  Info,
  Briefcase,
  HeartHandshake,
  Mail,
  type LucideIcon,
} from "lucide-react";

/** A single destination link. */
export type NavLeaf = {
  label: string;
  href: string;
  description?: string;
  icon?: LucideIcon;
};

/** A titled column of links (Microsoft-style text columns). */
export type NavGroup = {
  heading: string;
  links: NavLeaf[];
};

/** A top-level navigation entry. */
export type NavEntry =
  | { label: string; href: string; kind: "link" }
  | {
      label: string;
      kind: "mega";
      /** Optional overview page for the section (e.g. Services → /services). */
      href?: string;
      /** "columns" = dense text columns (Services); "cards" = rich cards. */
      variant: "columns" | "cards";
      groups?: NavGroup[];
      cards?: NavLeaf[];
      /** Optional promoted link shown in the panel footer. */
      cta?: NavLeaf;
    };

/* --------------------------- Services (mega) ------------------------- */
const serviceGroups: NavGroup[] = [
  {
    heading: "Development",
    links: [
      { label: "Custom Software Development", href: "/services#custom-software" },
      { label: "Web Development", href: "/services#web-development" },
      { label: "Mobile App Development", href: "/services#mobile-development" },
      { label: "UI/UX Design", href: "/services#ui-ux-design" },
    ],
  },
  {
    heading: "Cloud & Infrastructure",
    links: [
      { label: "Cloud Solutions", href: "/services#cloud-solutions" },
      { label: "DevOps", href: "/services#devops" },
      { label: "Data Engineering", href: "/services#data-engineering" },
      { label: "Legacy Modernization", href: "/services#legacy-modernization" },
    ],
  },
  {
    heading: "AI, Data & Quality",
    links: [
      { label: "AI & Machine Learning", href: "/services#ai-ml" },
      { label: "QA & Testing", href: "/services#qa-testing" },
      { label: "ERP/CRM Development", href: "/services#erp-crm" },
      { label: "IT Consulting", href: "/services#it-consulting" },
    ],
  },
  {
    heading: "Dedicated Team",
    links: [
      { label: "Dedicated Development Teams", href: "/services#dedicated-teams" },
      { label: "All services →", href: "/services" },
    ],
  },
];

/* -------------------------- Solutions (mega) ------------------------- */
const solutionCards: NavLeaf[] = [
  { label: "Industries", href: "/industries", icon: Building2, description: "Sector-specific delivery — fintech, health, retail and more." },
  { label: "Case Studies", href: "/case-studies", icon: Trophy, description: "Outcomes we've shipped for clients across the globe." },
  { label: "Technologies", href: "/technologies", icon: Cpu, description: "The modern stack behind everything we build." },
];

/* --------------------------- Insights (mega) ------------------------- */
const insightCards: NavLeaf[] = [
  { label: "Blog", href: "/blog", icon: Newspaper, description: "Engineering deep-dives, playbooks and lessons learned." },
  { label: "Resources", href: "/resources", icon: BookOpen, description: "Whitepapers, guides, eBooks and documentation." },
  { label: "News", href: "/news", icon: Megaphone, description: "Company updates, announcements, events and press." },
];

/* --------------------------- Company (mega) -------------------------- */
const companyCards: NavLeaf[] = [
  { label: "Careers", href: "/careers", icon: Briefcase, description: "Open roles across engineering, design and QA." },
  { label: "Benefits & Perks", href: "/benefits", icon: HeartHandshake, description: "Why people love building with us." },
  { label: "About Us", href: "/about", icon: Info, description: "Our story, mission and the team behind the work." },
  { label: "Contact", href: "/contact", icon: Mail, description: "Start a conversation — we reply within 48 hours." },
];

export const mainNav: NavEntry[] = [
  { label: "Home", href: "/", kind: "link" },
  { label: "Services", kind: "mega", variant: "columns", href: "/services", groups: serviceGroups },
  { label: "Solutions", kind: "mega", variant: "cards", cards: solutionCards },
  { label: "Insights", kind: "mega", variant: "cards", cards: insightCards },
  { label: "Company", kind: "mega", variant: "cards", cards: companyCards },
];

/** Primary header CTA. */
export const navCta: NavLeaf = { label: "Schedule a Consultation", href: "/contact" };
