import {
  DollarSign,
  MessagesSquare,
  LifeBuoy,
  Handshake,
  GraduationCap,
  ShieldCheck,
  Workflow,
  CheckCircle2,
  Award,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { FaqItem } from "@/components/sections/faq";
import type { DifferentiatorItem } from "@/components/sections/why-choose-us";
import { siteConfig } from "@/lib/site-config";

export type ContactCard = {
  icon: LucideIcon;
  title: string;
  email: string;
  phone: string;
  availability: string;
};

export const contactCards: ContactCard[] = [
  {
    icon: DollarSign,
    title: "Sales",
    email: "sales@nexoratech.com",
    phone: siteConfig.phone,
    availability: "Mon–Fri, 9am–6pm (CET overlap)",
  },
  {
    icon: MessagesSquare,
    title: "General Inquiry",
    email: siteConfig.email,
    phone: siteConfig.phone,
    availability: "Response within 24 hours",
  },
  {
    icon: LifeBuoy,
    title: "Support",
    email: "support@nexoratech.com",
    phone: siteConfig.phone,
    availability: "Mon–Fri, active-engagement clients",
  },
  {
    icon: Handshake,
    title: "Partnerships",
    email: "partnerships@nexoratech.com",
    phone: siteConfig.phone,
    availability: "By appointment",
  },
  {
    icon: GraduationCap,
    title: "Careers",
    email: "careers@nexoratech.com",
    phone: siteConfig.phone,
    availability: "Response within 3 business days",
  },
];

export type OfficeLocation = {
  city: string;
  type: string;
  address?: string;
  phone?: string;
  email?: string;
  note?: string;
  mapsQuery?: string;
};

export const officeLocations: OfficeLocation[] = [
  {
    city: "Dhaka, Bangladesh",
    type: "Headquarters",
    address: siteConfig.address,
    phone: siteConfig.phone,
    email: siteConfig.email,
    mapsQuery: siteConfig.address,
  },
  {
    city: "Berlin, Germany",
    type: "Representative Office (placeholder)",
    note: "European client coordination, scheduled through our Dhaka-based delivery team — book a discovery call to reach us.",
  },
  {
    city: "Oslo, Norway",
    type: "Representative Office (placeholder)",
    note: "Nordic client coordination, scheduled through our Dhaka-based delivery team — book a discovery call to reach us.",
  },
];

export const businessInfo = {
  workingHours: "Mon–Fri, 9:00–18:00 (GMT+6)",
  responseTime: "Within 24 hours for new inquiries",
  languages: ["English", "German", "Bengali"],
  timezoneOverlap: ["Europe", "United Kingdom", "North America"],
};

export const whyChooseUsContact: DifferentiatorItem[] = [
  {
    icon: Users,
    title: "Dedicated Teams",
    description: "The same engineers for the life of your engagement — no bench rotation.",
  },
  {
    icon: MessagesSquare,
    title: "Transparent Communication",
    description: "Sprint boards, velocity, and blockers visible to you at all times.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security",
    description: "Least-privilege access, audited credentials, and security reviewed by default.",
  },
  {
    icon: Workflow,
    title: "Agile Delivery",
    description: "Two-week sprints with a working demo at the end of every cycle.",
  },
  {
    icon: Handshake,
    title: "Long-Term Partnership",
    description: "We optimize for a five-year relationship, not a three-month contract.",
  },
  {
    icon: CheckCircle2,
    title: "Quality Assurance",
    description: "Dedicated QA embedded in every team, not bolted on after development.",
  },
  {
    icon: Award,
    title: "Experienced Engineers",
    description: "Senior-led teams — juniors are mentored on your project, never learning on your budget.",
  },
];

export const contactFaq: FaqItem[] = [
  {
    question: "How quickly can we start?",
    answer:
      "Most engagements kick off within two to four weeks of a signed agreement, depending on the team composition you need. Small dedicated-engineer additions can move faster.",
  },
  {
    question: "Do you sign NDAs?",
    answer:
      "Yes — we sign a mutual NDA before any technical or business details are discussed, typically ahead of the first discovery call if needed.",
  },
  {
    question: "What engagement models do you offer?",
    answer:
      "Dedicated Team, Fixed Cost, and Time & Material — we'll recommend the right model based on how well-defined your scope is today.",
  },
  {
    question: "How do you estimate projects?",
    answer:
      "Fixed-cost work gets a detailed estimate after a scoping phase; dedicated-team engagements are priced by team composition and monthly capacity instead.",
  },
  {
    question: "Can we hire dedicated developers?",
    answer:
      "Yes — dedicated hiring is one of our core engagement models, from a single embedded engineer to a full multi-team delivery organization.",
  },
];

export const countryOptions = [
  "Germany",
  "Norway",
  "United Kingdom",
  "United States",
  "Netherlands",
  "Sweden",
  "Denmark",
  "Canada",
  "Other",
];

export const companySizeOptions = [
  "1–10 employees",
  "11–50 employees",
  "51–200 employees",
  "201–500 employees",
  "500+ employees",
];

export const industryOptions = [
  "FinTech",
  "Healthcare",
  "E-commerce",
  "Logistics",
  "Manufacturing",
  "EdTech",
  "Other",
];

export const serviceInterestOptions = [
  "Dedicated Development Teams",
  "Custom Software Development",
  "Web Development",
  "Mobile App Development",
  "Cloud Solutions",
  "DevOps",
  "UI/UX Design",
  "QA & Testing",
  "AI & Machine Learning",
  "Not sure yet",
];

export const budgetRangeOptions = [
  "Under $25,000",
  "$25,000 – $50,000",
  "$50,000 – $100,000",
  "$100,000 – $250,000",
  "$250,000+",
];

export const timelineOptions = [
  "Immediately",
  "1–3 months",
  "3–6 months",
  "6+ months",
  "Just exploring",
];
