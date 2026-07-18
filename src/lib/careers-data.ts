import {
  GraduationCap,
  Globe2,
  Cpu,
  Home,
  Banknote,
  Clock,
  HeartPulse,
  Award,
  BookOpen,
  TrendingUp,
  Users,
  Lightbulb,
  Target,
  Heart,
  MessagesSquare,
  Gauge,
  FileText,
  PhoneCall,
  Code2,
  CheckCircle2,
  Laptop,
  Plane,
  ShieldCheck,
  Rocket,
  GitBranch,
  Workflow,
  Eye,
  RefreshCcw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  SiReact,
  SiNodedotjs,
  SiTypescript,
  SiPostgresql,
  SiDocker,
  SiKubernetes,
  SiTerraform,
  SiFlutter,
  SiCypress,
  SiSelenium,
  SiFigma,
  SiPython,
  SiApacheairflow,
  SiApachekafka,
  SiSnowflake,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";

import type { TechTag } from "@/components/ui/tech-badge";
import type { FaqItem } from "@/components/sections/faq";

export const whyWorkWithUs: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: GraduationCap,
    title: "Learning & Growth",
    description: "Dedicated time every sprint for training, certifications, and internal tech talks.",
  },
  {
    icon: Globe2,
    title: "International Clients",
    description: "Work directly with product teams across Germany, Norway, the UK, and the US.",
  },
  {
    icon: Cpu,
    title: "Modern Tech Stack",
    description: "TypeScript, React, Go, Kubernetes — not a decade-old legacy codebase.",
  },
  {
    icon: Home,
    title: "Remote-Friendly",
    description: "Hybrid by default, remote-friendly by design, for roles where it makes sense.",
  },
  {
    icon: Banknote,
    title: "Competitive Salary",
    description: "Compensation benchmarked against the regional market leaders, reviewed annually.",
  },
  {
    icon: Clock,
    title: "Flexible Working Hours",
    description: "Core overlap hours with European clients, flexible start and end times otherwise.",
  },
  {
    icon: HeartPulse,
    title: "Health Benefits",
    description: "Medical coverage for you and your immediate family from day one.",
  },
  {
    icon: Award,
    title: "Performance Bonuses",
    description: "Transparent, criteria-based bonuses tied to delivery and client outcomes.",
  },
  {
    icon: BookOpen,
    title: "Training Budget",
    description: "An annual budget for courses, books, and conferences — yours to allocate.",
  },
  {
    icon: TrendingUp,
    title: "Career Development",
    description: "Defined progression tracks from engineer to staff and technical leadership.",
  },
  {
    icon: Users,
    title: "Mentorship",
    description: "Every engineer is paired with a senior mentor for their first six months.",
  },
  {
    icon: Lightbulb,
    title: "Innovation Culture",
    description: "20% time for internal tools, open-source contributions, and R&D projects.",
  },
];

export const cultureValues: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "We budget real time for new ideas, not just the next ticket in the backlog.",
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "Cross-functional by default — engineers, designers, and QA plan together.",
  },
  {
    icon: Target,
    title: "Ownership",
    description: "You own outcomes, not just tasks — from architecture decisions to on-call.",
  },
  {
    icon: Heart,
    title: "Respect",
    description: "Direct, kind feedback culture — no politics, no blame, no ego in code review.",
  },
  {
    icon: MessagesSquare,
    title: "Transparency",
    description: "Salary bands, promotion criteria, and roadmap decisions are shared openly.",
  },
  {
    icon: BookOpen,
    title: "Continuous Learning",
    description: "Weekly tech talks, book clubs, and a culture that expects you to keep growing.",
  },
  {
    icon: Gauge,
    title: "Engineering Excellence",
    description: "Code review, testing, and architecture standards we hold ourselves to, always.",
  },
];

export const hiringProcess: {
  icon: LucideIcon;
  stage: string;
  duration: string;
  description: string;
}[] = [
  {
    icon: FileText,
    stage: "Apply",
    duration: "Day 1",
    description: "Submit your CV and a short note on what you'd want to work on here.",
  },
  {
    icon: PhoneCall,
    stage: "HR Screening",
    duration: "2–3 days",
    description: "A 30-minute call about your background, expectations, and logistics.",
  },
  {
    icon: Code2,
    stage: "Technical Assessment",
    duration: "3–5 days",
    description: "A take-home exercise scoped to roughly 2–3 hours of focused work.",
  },
  {
    icon: Users,
    stage: "Technical Interview",
    duration: "About 1 week",
    description: "Live discussion of your assessment plus system design and architecture.",
  },
  {
    icon: Award,
    stage: "Final Interview",
    duration: "2–3 days",
    description: "A conversation with engineering leadership on culture and long-term fit.",
  },
  {
    icon: CheckCircle2,
    stage: "Offer",
    duration: "1–2 days",
    description: "A written offer with transparent compensation and a clear start date.",
  },
];

export type JobOpening = {
  slug: string;
  title: string;
  department: string;
  employmentType: string;
  experienceLevel: string;
  location: string;
  techStack: TechTag[];
  description: string;
};

export const openPositions: JobOpening[] = [
  {
    slug: "senior-fullstack-engineer",
    title: "Senior Full-Stack Engineer",
    department: "Engineering",
    employmentType: "Full-time",
    experienceLevel: "Senior",
    location: "Dhaka, Bangladesh (Hybrid)",
    techStack: [
      { label: "React", icon: SiReact },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "TypeScript", icon: SiTypescript },
      { label: "PostgreSQL", icon: SiPostgresql },
    ],
    description:
      "Lead feature delivery on a client-facing dedicated team, from architecture decisions through production monitoring.",
  },
  {
    slug: "devops-engineer",
    title: "DevOps Engineer",
    department: "Engineering",
    employmentType: "Full-time",
    experienceLevel: "Mid-Level",
    location: "Dhaka, Bangladesh (Remote-friendly)",
    techStack: [
      { label: "Docker", icon: SiDocker },
      { label: "Kubernetes", icon: SiKubernetes },
      { label: "Terraform", icon: SiTerraform },
      { label: "AWS", icon: FaAws },
    ],
    description:
      "Own CI/CD pipelines and cloud infrastructure for multiple client engagements, with a focus on release reliability.",
  },
  {
    slug: "mobile-engineer-react-native",
    title: "Mobile Engineer (React Native)",
    department: "Engineering",
    employmentType: "Full-time",
    experienceLevel: "Mid-Level",
    location: "Remote",
    techStack: [
      { label: "React Native", icon: SiReact },
      { label: "TypeScript", icon: SiTypescript },
      { label: "Flutter", icon: SiFlutter },
    ],
    description:
      "Build and ship cross-platform mobile apps for international clients, from prototype through App Store release.",
  },
  {
    slug: "qa-engineer-automation",
    title: "QA Engineer (Automation)",
    department: "Quality Assurance",
    employmentType: "Full-time",
    experienceLevel: "Mid-Level",
    location: "Dhaka, Bangladesh (Hybrid)",
    techStack: [
      { label: "Cypress", icon: SiCypress },
      { label: "Selenium", icon: SiSelenium },
      { label: "Playwright" },
    ],
    description:
      "Design and maintain automated regression suites embedded directly in client delivery teams.",
  },
  {
    slug: "ui-ux-designer",
    title: "UI/UX Designer",
    department: "Design",
    employmentType: "Full-time",
    experienceLevel: "Senior",
    location: "Dhaka, Bangladesh (Hybrid)",
    techStack: [{ label: "Figma", icon: SiFigma }, { label: "Design Systems" }],
    description:
      "Lead product design for enterprise clients, from research and flows through developer-ready component specs.",
  },
  {
    slug: "data-engineer",
    title: "Data Engineer",
    department: "Data",
    employmentType: "Full-time",
    experienceLevel: "Senior",
    location: "Remote",
    techStack: [
      { label: "Python", icon: SiPython },
      { label: "Airflow", icon: SiApacheairflow },
      { label: "Kafka", icon: SiApachekafka },
      { label: "Snowflake", icon: SiSnowflake },
    ],
    description:
      "Build ingestion and warehousing pipelines for high-volume client workloads, with a focus on data quality.",
  },
  {
    slug: "engineering-manager",
    title: "Engineering Manager",
    department: "Engineering",
    employmentType: "Full-time",
    experienceLevel: "Leadership",
    location: "Dhaka, Bangladesh",
    techStack: [{ label: "Agile" }, { label: "Architecture" }, { label: "Delivery" }],
    description:
      "Lead a group of dedicated-team engineers across two to three client engagements, owning delivery quality and growth.",
  },
  {
    slug: "junior-software-engineer-graduate-program",
    title: "Junior Software Engineer (Graduate Program)",
    department: "Engineering",
    employmentType: "Full-time",
    experienceLevel: "Entry-Level",
    location: "Dhaka, Bangladesh",
    techStack: [
      { label: "React", icon: SiReact },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "Git" },
    ],
    description:
      "A structured 12-month graduate program pairing you with a senior mentor across two client rotations.",
  },
  {
    slug: "software-engineering-intern",
    title: "Software Engineering Intern",
    department: "Engineering",
    employmentType: "Internship",
    experienceLevel: "Entry-Level",
    location: "Dhaka, Bangladesh (On-site)",
    techStack: [{ label: "React", icon: SiReact }, { label: "Git" }],
    description:
      "A 3-month paid internship building real features on an internal tools team, with mentorship throughout.",
  },
];

export const employeeBenefits: { icon: LucideIcon; label: string }[] = [
  { icon: Clock, label: "Flexible Hours" },
  { icon: Plane, label: "Paid Leave" },
  { icon: HeartPulse, label: "Medical Benefits" },
  { icon: BookOpen, label: "Learning Budget" },
  { icon: Award, label: "Performance Bonus" },
  { icon: Users, label: "Conference Sponsorship" },
  { icon: Laptop, label: "Latest Equipment" },
  { icon: Sparkles, label: "Annual Retreat" },
  { icon: ShieldCheck, label: "Certification Support" },
  { icon: Rocket, label: "International Exposure" },
];

export const engineeringCulture: { icon: LucideIcon; label: string }[] = [
  { icon: Workflow, label: "Agile" },
  { icon: Eye, label: "Code Reviews" },
  { icon: Users, label: "Pair Programming" },
  { icon: RefreshCcw, label: "CI/CD" },
  { icon: MessagesSquare, label: "Knowledge Sharing" },
  { icon: Cpu, label: "Modern Architecture" },
  { icon: GitBranch, label: "Open Source" },
  { icon: Lightbulb, label: "Innovation" },
];

export const careersFaq: FaqItem[] = [
  {
    question: "How long is the hiring process?",
    answer:
      "Typically two to three weeks end-to-end, from application to offer, across the six stages outlined above. We move faster where we can.",
  },
  {
    question: "Do you offer remote work?",
    answer:
      "Yes — most engineering roles are hybrid or remote-friendly, with core hours overlapping European client time zones. A few roles are Dhaka-based by design.",
  },
  {
    question: "Can fresh graduates apply?",
    answer:
      "Yes. Our graduate program is a structured 12-month track with dedicated mentorship — see the graduate and internship listings above.",
  },
  {
    question: "Do you provide internships?",
    answer:
      "Yes, paid internships typically run three months with a defined project and a senior mentor, aimed at students and recent graduates.",
  },
  {
    question: "What technologies do you use?",
    answer:
      "Primarily TypeScript, React, and Node.js, with Go, Python, and Kubernetes/Terraform on the infrastructure side — the exact stack depends on the team you join.",
  },
];
