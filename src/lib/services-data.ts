import {
  Users,
  Code2,
  Globe,
  Smartphone,
  CloudCog,
  Workflow,
  PenTool,
  ShieldCheck,
  BrainCog,
  Database,
  Boxes,
  RefreshCcw,
  Lightbulb,
} from "lucide-react";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiNodedotjs,
  SiPython,
  SiGo,
  SiPostgresql,
  SiTailwindcss,
  SiFlutter,
  SiSwift,
  SiKotlin,
  SiDocker,
  SiKubernetes,
  SiTerraform,
  SiGooglecloud,
  SiGithubactions,
  SiJenkins,
  SiFigma,
  SiSketch,
  SiSelenium,
  SiCypress,
  SiJest,
  SiTensorflow,
  SiPytorch,
  SiScikitlearn,
  SiApacheairflow,
  SiApachekafka,
  SiApachespark,
  SiSnowflake,
  SiOdoo,
  SiDotnet,
  SiPhp,
  SiLaravel,
} from "react-icons/si";
import { FaAws, FaJava } from "react-icons/fa6";

import type { TechTag } from "@/components/ui/tech-badge";

export type ServiceEntry = {
  slug: string;
  icon: typeof Users;
  title: string;
  tagline: string;
  overview: string;
  benefits: string[];
  technologies: TechTag[];
};

export const deliveryProcess = [
  {
    title: "Discovery & scoping",
    description:
      "We map your codebase, constraints, and success criteria before proposing a team shape or timeline.",
  },
  {
    title: "Team & architecture design",
    description:
      "You approve the engineers and the technical approach before a single sprint starts — no surprises later.",
  },
  {
    title: "Build, test, iterate",
    description:
      "Two-week sprints, visible boards, and a working demo at the end of every cycle.",
  },
  {
    title: "Launch & ongoing support",
    description:
      "We stay on for monitoring, on-call rotation, and iteration — the same engineers, not a handoff to a new team.",
  },
] as const;

export const services: ServiceEntry[] = [
  {
    slug: "dedicated-teams",
    icon: Users,
    title: "Dedicated Development Teams",
    tagline: "Senior engineers embedded in your organization, on your stack",
    overview:
      "A ring-fenced pod of engineers who work inside your existing tools, ceremonies, and codebase — reporting to your roadmap, not ours. You get direct access to every engineer, not a rotating pool.",
    benefits: [
      "Same engineers for the life of the engagement — no bench rotation",
      "Direct Slack/Teams access to every team member, no account-manager layer",
      "Ramps from 2 to 20+ engineers without a re-negotiated contract",
      "You keep IP, source control, and infrastructure ownership",
    ],
    technologies: [
      { label: "React", icon: SiReact },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "TypeScript", icon: SiTypescript },
      { label: "AWS", icon: FaAws },
    ],
  },
  {
    slug: "custom-software",
    icon: Code2,
    title: "Custom Software Development",
    tagline: "Purpose-built systems instead of stretched off-the-shelf tools",
    overview:
      "End-to-end product engineering for systems that don't fit a SaaS template — internal tools, marketplaces, workflow platforms, and the software your business actually differentiates on.",
    benefits: [
      "Architecture reviewed against your 3-year scale plan, not just launch day",
      "Full test coverage and CI/CD from the first sprint, not bolted on later",
      "Documentation and onboarding runbooks handed over, not just code",
      "Fixed-scope or T&M engagement models, your choice",
    ],
    technologies: [
      { label: "TypeScript", icon: SiTypescript },
      { label: "Python", icon: SiPython },
      { label: "Go", icon: SiGo },
      { label: "PostgreSQL", icon: SiPostgresql },
    ],
  },
  {
    slug: "web-development",
    icon: Globe,
    title: "Web Development",
    tagline: "Marketing sites to complex web applications",
    overview:
      "High-performance, accessible web front ends — from content-driven marketing sites to data-dense enterprise dashboards — built on modern frameworks with SEO and Core Web Vitals as defaults.",
    benefits: [
      "Server-rendered by default for SEO and first-paint performance",
      "WCAG-conscious markup and keyboard navigation, not an afterthought",
      "Component libraries built for reuse across future products",
      "95+ target Lighthouse scores across performance, SEO, and accessibility",
    ],
    technologies: [
      { label: "React", icon: SiReact },
      { label: "Next.js", icon: SiNextdotjs },
      { label: "TypeScript", icon: SiTypescript },
      { label: "Tailwind CSS", icon: SiTailwindcss },
    ],
  },
  {
    slug: "mobile-development",
    icon: Smartphone,
    title: "Mobile App Development",
    tagline: "Native-feel apps on iOS, Android, and cross-platform",
    overview:
      "Consumer and enterprise mobile apps built either natively or cross-platform depending on your performance and budget constraints — shipped through your App Store and Play Console accounts.",
    benefits: [
      "Cross-platform by default, native when performance requires it",
      "CI pipelines for automated builds, signing, and store submission",
      "Offline-first data patterns for field and low-connectivity use cases",
      "Analytics and crash reporting wired in from the first release",
    ],
    technologies: [
      { label: "React", icon: SiReact },
      { label: "Flutter", icon: SiFlutter },
      { label: "Swift", icon: SiSwift },
      { label: "Kotlin", icon: SiKotlin },
    ],
  },
  {
    slug: "cloud-solutions",
    icon: CloudCog,
    title: "Cloud Solutions",
    tagline: "Infrastructure that scales without a rewrite",
    overview:
      "Cloud architecture, migration, and cost optimization across AWS and GCP — infrastructure-as-code from day one so your environment is reproducible, auditable, and never a single engineer's tribal knowledge.",
    benefits: [
      "Infrastructure defined in code — every environment is reproducible",
      "Cost audits included; most migrations recover part of their spend",
      "Multi-region and disaster-recovery patterns for regulated workloads",
      "Zero-downtime migration paths for live production systems",
    ],
    technologies: [
      { label: "AWS", icon: FaAws },
      { label: "Google Cloud", icon: SiGooglecloud },
      { label: "Terraform", icon: SiTerraform },
      { label: "Kubernetes", icon: SiKubernetes },
    ],
  },
  {
    slug: "devops",
    icon: Workflow,
    title: "DevOps",
    tagline: "CI/CD, observability, and release discipline",
    overview:
      "We build the delivery pipeline your engineers actually want — fast CI, automated rollbacks, and monitoring that pages the right person before customers notice, not after.",
    benefits: [
      "Deploy pipelines that run in minutes, not hours",
      "Automated rollback on failed health checks, no manual firefighting",
      "Centralized logging, tracing, and alerting from week one",
      "Runbooks so on-call isn't tribal knowledge in one engineer's head",
    ],
    technologies: [
      { label: "Docker", icon: SiDocker },
      { label: "Kubernetes", icon: SiKubernetes },
      { label: "GitHub Actions", icon: SiGithubactions },
      { label: "Jenkins", icon: SiJenkins },
    ],
  },
  {
    slug: "ui-ux-design",
    icon: PenTool,
    title: "UI/UX Design",
    tagline: "Enterprise-grade interfaces backed by research",
    overview:
      "Product design that starts with user flows and information architecture, not visuals — so the interface we ship reduces support tickets instead of generating new ones.",
    benefits: [
      "Design systems delivered as reusable, developer-ready components",
      "Usability validated before a single line of production code",
      "WCAG 2.1 AA accessibility built into every component spec",
      "Direct design-to-code handoff with the engineering team, no black box",
    ],
    technologies: [
      { label: "Figma", icon: SiFigma },
      { label: "Sketch", icon: SiSketch },
      { label: "Design Tokens" },
      { label: "WCAG 2.1 AA" },
    ],
  },
  {
    slug: "qa-testing",
    icon: ShieldCheck,
    title: "QA & Testing",
    tagline: "Independent quality engineering, not developer self-checks",
    overview:
      "A dedicated QA function — manual and automated — that sits alongside development rather than after it, so regressions are caught in the same sprint they're introduced.",
    benefits: [
      "Automated regression suites run on every pull request",
      "Manual exploratory testing for the edge cases scripts miss",
      "Performance and load testing before major releases, not after incidents",
      "Test coverage reporting visible to you, not just the dev team",
    ],
    technologies: [
      { label: "Selenium", icon: SiSelenium },
      { label: "Cypress", icon: SiCypress },
      { label: "Jest", icon: SiJest },
      { label: "k6" },
    ],
  },
  {
    slug: "ai-ml",
    icon: BrainCog,
    title: "AI & Machine Learning",
    tagline: "Applied ML and LLM integration, grounded in your data",
    overview:
      "From LLM-powered product features to classical ML pipelines — we integrate models into production systems with the same monitoring and rollback discipline as the rest of your stack.",
    benefits: [
      "Evaluation harnesses built before a model goes anywhere near production",
      "Cost and latency budgets set upfront, not discovered after launch",
      "Data pipelines built for retraining, not one-off notebooks",
      "Human-in-the-loop safeguards for customer-facing AI features",
    ],
    technologies: [
      { label: "Python", icon: SiPython },
      { label: "TensorFlow", icon: SiTensorflow },
      { label: "PyTorch", icon: SiPytorch },
      { label: "scikit-learn", icon: SiScikitlearn },
    ],
  },
  {
    slug: "data-engineering",
    icon: Database,
    title: "Data Engineering",
    tagline: "Pipelines and warehouses your analytics can trust",
    overview:
      "We design ingestion, transformation, and warehousing layers that hold up under real production load — with data quality checks so downstream dashboards don't silently drift wrong.",
    benefits: [
      "Data contracts and quality tests, not just ETL jobs",
      "Warehouse modeling built for the reports you'll need in a year",
      "Orchestration with clear lineage and failure alerting",
      "Cost-aware pipeline design for high-volume workloads",
    ],
    technologies: [
      { label: "Apache Airflow", icon: SiApacheairflow },
      { label: "Apache Kafka", icon: SiApachekafka },
      { label: "Apache Spark", icon: SiApachespark },
      { label: "Snowflake", icon: SiSnowflake },
    ],
  },
  {
    slug: "erp-crm",
    icon: Boxes,
    title: "ERP/CRM Development",
    tagline: "Systems that fit your process, not the other way around",
    overview:
      "Implementation, customization, and integration for ERP and CRM platforms — including open-source options — so operations teams get software shaped around how they actually work.",
    benefits: [
      "Process mapping before configuration, so the system fits day-one workflows",
      "Custom module development where off-the-shelf falls short",
      "Data migration from legacy systems with reconciliation, not just export/import",
      "Integration with existing finance, HR, and support tooling",
    ],
    technologies: [
      { label: "Odoo", icon: SiOdoo },
      { label: "Salesforce" },
      { label: "SAP integration" },
      { label: "REST/SOAP APIs" },
    ],
  },
  {
    slug: "legacy-modernization",
    icon: RefreshCcw,
    title: "Legacy System Modernization",
    tagline: "Incremental migration, not a risky big-bang rewrite",
    overview:
      "We modernize aging systems in place — strangling legacy modules behind new interfaces so the business keeps running while the platform underneath is rebuilt piece by piece.",
    benefits: [
      "Strangler-fig migration patterns to avoid all-at-once cutover risk",
      "Full regression coverage of legacy behavior before any change lands",
      "Incremental delivery, so value ships before the migration is 100% done",
      "Knowledge capture from legacy systems with no remaining documentation",
    ],
    technologies: [
      { label: "Java", icon: FaJava },
      { label: ".NET", icon: SiDotnet },
      { label: "PHP", icon: SiPhp },
      { label: "Laravel", icon: SiLaravel },
    ],
  },
  {
    slug: "it-consulting",
    icon: Lightbulb,
    title: "IT Consulting",
    tagline: "Independent technical advice before you commit budget",
    overview:
      "Architecture reviews, technology due diligence, and delivery audits for teams that need an outside opinion before a major build, acquisition, or platform decision.",
    benefits: [
      "Vendor-neutral recommendations — we're not selling you a specific stack",
      "Technical due diligence reports for M&A and investment decisions",
      "Delivery process audits when velocity or quality has stalled",
      "Roadmap and staffing plans your internal team can execute without us",
    ],
    technologies: [
      { label: "Architecture Review" },
      { label: "Technical Due Diligence" },
      { label: "Delivery Audits" },
      { label: "Roadmapping" },
    ],
  },
];
