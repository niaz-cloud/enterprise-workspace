import {
  GraduationCap,
  Award,
  Users,
  BookOpen,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import type { Testimonial } from "@/components/sections/testimonial-card";
import type { FaqItem } from "@/components/sections/faq";

/** Learning & Development tracks (placeholder content). */
export const learningTracks: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: GraduationCap, title: "Structured Learning Paths", description: "Role-based curricula that grow with you — from onboarding fundamentals to advanced architecture." },
  { icon: Award, title: "Certification Support", description: "We fund and schedule the certifications that matter for your track: cloud, security, and more." },
  { icon: Users, title: "Mentorship Program", description: "Every engineer is paired with a senior mentor for regular guidance and career coaching." },
  { icon: BookOpen, title: "Annual Learning Budget", description: "A personal budget for courses, books, and conferences — you choose what moves you forward." },
  { icon: Target, title: "Internal Tech Talks", description: "Weekly sessions where teams share what they've built, broken, and learned along the way." },
  { icon: TrendingUp, title: "Clear Growth Ladders", description: "Transparent levels and expectations so you always know what the next step looks like." },
];

/** Employee testimonials (placeholder content). */
export const benefitsTestimonials: Testimonial[] = [
  {
    quote:
      "The learning budget and mentorship changed my career. In two years I went from mid-level to leading a delivery team — with real support the whole way.",
    role: "Senior Software Engineer",
    context: "3 years with the company",
  },
  {
    quote:
      "Flexible hours and a genuinely remote-first culture mean I do my best work without sacrificing life outside it. Trust here isn't a slogan — it's the default.",
    role: "Product Designer",
    context: "2 years with the company",
  },
  {
    quote:
      "I've never worked somewhere that invests this much in people. Certifications, conferences, retreats — growth is built into how the company operates.",
    role: "DevOps Engineer",
    context: "4 years with the company",
  },
];

/** Benefits & Perks FAQ (placeholder content). */
export const benefitsFaq: FaqItem[] = [
  {
    question: "Is the team fully remote?",
    answer:
      "We're remote-friendly by default. Most roles can be done from anywhere in our supported regions, with optional access to co-working spaces where available.",
  },
  {
    question: "How does the learning budget work?",
    answer:
      "Every employee receives an annual budget for courses, books, and conferences. You decide how to spend it, and certification fees relevant to your role are covered separately.",
  },
  {
    question: "What do working hours look like?",
    answer:
      "We focus on outcomes, not clock-watching. Teams agree on a few core overlap hours for collaboration, and you arrange the rest of your day around when you do your best work.",
  },
  {
    question: "Do you support career growth into leadership?",
    answer:
      "Yes. We maintain transparent growth ladders for both individual-contributor and management tracks, backed by mentorship and regular career conversations.",
  },
  {
    question: "What about health and time off?",
    answer:
      "We provide health insurance, generous paid leave, and company-wide recharge days, plus team retreats to bring distributed teams together in person.",
  },
];
