import {
  Banknote,
  HeartPulse,
  ShoppingCart,
  Truck,
  Factory,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiTypescript,
  SiPostgresql,
  SiGo,
  SiPython,
  SiDocker,
  SiDotnet,
  SiApachekafka,
  SiRedis,
  SiStripe,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";

import type { TechTag } from "@/components/ui/tech-badge";
import type { Testimonial } from "@/components/sections/testimonial-card";

export type EngagementModel = "Dedicated Team" | "Fixed Cost" | "Time & Material";

export type MetricPoint = { label: string; value: string };

export type CaseStudy = {
  slug: string;
  name: string;
  industry: string;
  industryIcon: LucideIcon;
  country: string;
  engagementModel: EngagementModel;
  timeline: string;
  teamSize: string;
  techStack: TechTag[];
  summary: string;
  cardResults: string[];
  challenge: string;
  goals: string[];
  solution: string;
  keyFeatures: string[];
  security: string;
  scalability: string;
  cloudInfrastructure: string;
  testingProcess: string;
  deploymentStrategy: string;
  businessImpact: MetricPoint[];
  roi: string;
  testimonial: Testimonial;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "nordic-ledger-fintech-platform",
    name: "Nordic Ledger",
    industry: "FinTech",
    industryIcon: Banknote,
    country: "Norway",
    engagementModel: "Dedicated Team",
    timeline: "9 months, ongoing",
    teamSize: "7 engineers + 1 delivery lead",
    techStack: [
      { label: "TypeScript", icon: SiTypescript },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "Kafka", icon: SiApachekafka },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Redis", icon: SiRedis },
      { label: "AWS", icon: FaAws },
    ],
    summary:
      "A core ledger and payments platform rebuilt for real-time settlement and regulatory reporting across the Nordics.",
    cardResults: [
      "60% faster settlement",
      "Zero-downtime migration",
      "Audit-ready reporting",
    ],
    challenge:
      "Nordic Ledger's legacy batch-settlement system couldn't support real-time payments regulation coming into effect across Norway and the EU, and nightly reconciliation jobs were increasingly missing their processing window as transaction volume grew.",
    goals: [
      "Move from batch to real-time settlement without disrupting live payment flows",
      "Produce an audit-ready ledger for regulator reporting",
      "Cut infrastructure cost per transaction",
    ],
    solution:
      "We introduced an event-sourced ledger core behind the existing API surface, migrating transaction types incrementally over eleven releases so the client's payment volume never paused for a cutover window.",
    keyFeatures: [
      "Event-sourced double-entry ledger",
      "Real-time settlement engine",
      "Automated regulator reporting exports",
      "Idempotent payment retry handling",
    ],
    security:
      "Every ledger mutation is append-only and cryptographically chained; access to production data is brokered through short-lived, audited credentials rather than shared service accounts.",
    scalability:
      "The settlement engine is horizontally partitioned by account shard, tested to 12x current peak transaction volume in load testing.",
    cloudInfrastructure:
      "AWS, multi-AZ RDS PostgreSQL, MSK-managed Kafka, containerized services on ECS.",
    testingProcess:
      "Contract tests against the legacy ledger ran in parallel with the new system for six weeks before cutover, comparing every transaction's output byte-for-byte.",
    deploymentStrategy:
      "Blue-green deployment per service with automated rollback on elevated error rates or settlement discrepancies.",
    businessImpact: [
      { label: "Settlement time", value: "-60%" },
      { label: "Reconciliation errors", value: "-92%" },
      { label: "Infra cost / transaction", value: "-35%" },
    ],
    roi: "The reduced infrastructure footprint and eliminated manual reconciliation work paid back the engagement cost within seven months.",
    testimonial: {
      quote:
        "The team didn't just deliver code — they understood settlement risk well enough to challenge our own assumptions about the migration order.",
      role: "VP of Engineering",
      context: "Nordic Ledger, Payments Infrastructure",
    },
  },
  {
    slug: "meridian-health-portal",
    name: "Meridian Health Portal",
    industry: "Healthcare",
    industryIcon: HeartPulse,
    country: "Germany",
    engagementModel: "Fixed Cost",
    timeline: "6 months",
    teamSize: "5 engineers, 1 UX designer",
    techStack: [
      { label: "React", icon: SiReact },
      { label: ".NET", icon: SiDotnet },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Azure" },
      { label: "FHIR" },
    ],
    summary:
      "A patient portal and clinician scheduling system built to FHIR interoperability standards for a multi-clinic provider network.",
    cardResults: [
      "45% fewer no-shows",
      "3 clinic systems unified",
      "GDPR-aligned data handling",
    ],
    challenge:
      "Three clinic networks were running on separate legacy scheduling systems with no shared patient record, causing duplicate bookings and manual data re-entry between front-desk and clinical staff.",
    goals: [
      "Unify patient scheduling across three clinic networks",
      "Reduce no-show rates through automated reminders",
      "Meet FHIR interoperability and GDPR data-handling requirements",
    ],
    solution:
      "We built a FHIR-compliant patient record layer that each clinic's existing system integrates against, plus a new booking portal patients actually want to use — SMS and email reminders included.",
    keyFeatures: [
      "FHIR-compliant patient record API",
      "Unified multi-clinic scheduling",
      "Automated appointment reminders",
      "Clinician-facing schedule dashboard",
    ],
    security:
      "Patient data is encrypted at rest and in transit, with role-based access scoped to each clinician's own patient panel and full audit logging of every record access.",
    scalability:
      "Stateless API layer behind an autoscaling app service, load-tested for the network's full patient base at 4x current concurrent booking volume.",
    cloudInfrastructure:
      "Azure App Service, Azure SQL, Azure AD B2C for patient identity.",
    testingProcess:
      "Clinical workflows were validated with front-desk staff in a staging environment for three weeks before go-live, alongside automated integration tests against the FHIR API.",
    deploymentStrategy:
      "Phased rollout, one clinic network at a time, with the legacy system kept in read-only fallback for two weeks after each cutover.",
    businessImpact: [
      { label: "No-show rate", value: "-45%" },
      { label: "Booking time", value: "-70%" },
      { label: "Clinics unified", value: "3" },
    ],
    roi: "Reduced no-shows alone recovered the equivalent of the engagement cost in clinician time within the first year.",
    testimonial: {
      quote:
        "Patients notice the difference immediately — booking takes two minutes instead of a phone call during business hours.",
      role: "Director of Operations",
      context: "Meridian Health Portal, Multi-Clinic Network",
    },
  },
  {
    slug: "urbancart-marketplace",
    name: "UrbanCart Marketplace",
    industry: "E-commerce",
    industryIcon: ShoppingCart,
    country: "United Kingdom",
    engagementModel: "Time & Material",
    timeline: "8 months, ongoing",
    teamSize: "8 engineers",
    techStack: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "Stripe", icon: SiStripe },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    summary:
      "A multi-vendor marketplace rebuilt from a monolithic storefront into a scalable platform supporting 5,000+ active sellers.",
    cardResults: [
      "300% seller growth in 12 months",
      "2.1s to 0.6s page load",
      "Zero checkout downtime at peak",
    ],
    challenge:
      "UrbanCart's original storefront was built for a single-seller catalog; opening the platform to third-party vendors required a data model, checkout flow, and admin tooling the existing codebase couldn't support without a rewrite.",
    goals: [
      "Support multi-vendor listings, payouts, and commission handling",
      "Cut page load time ahead of a major seasonal sales event",
      "Give sellers self-service inventory and order tooling",
    ],
    solution:
      "We re-platformed the storefront on Next.js with server-side rendering for catalog pages, introduced a vendor payout ledger integrated with Stripe Connect, and shipped a seller-facing admin dashboard.",
    keyFeatures: [
      "Multi-vendor catalog and checkout",
      "Stripe Connect payouts and commission handling",
      "Seller self-service admin dashboard",
      "Server-rendered catalog for SEO and speed",
    ],
    security:
      "PCI scope is minimized by routing all payment data directly through Stripe; seller accounts use scoped API tokens rather than shared marketplace credentials.",
    scalability:
      "Catalog and search run behind a CDN-cached edge layer; the platform held Black Friday-level traffic in load testing without a checkout queue.",
    cloudInfrastructure:
      "AWS, CloudFront, Aurora PostgreSQL, containerized services on ECS Fargate.",
    testingProcess:
      "Automated end-to-end checkout tests run against every pull request, plus dedicated load testing ahead of the client's two annual peak sales events.",
    deploymentStrategy:
      "Continuous deployment to a canary environment with automated traffic shifting once error and latency thresholds are confirmed healthy.",
    businessImpact: [
      { label: "Page load time", value: "-71%" },
      { label: "Active sellers", value: "+300%" },
      { label: "Checkout conversion", value: "+18%" },
    ],
    roi: "The faster checkout flow alone lifted conversion enough to offset the full cost of the re-platform within the first peak sales season.",
    testimonial: {
      quote:
        "We went into our biggest sales weekend of the year on a platform that had never handled that kind of load before — it didn't blink.",
      role: "Head of E-commerce",
      context: "UrbanCart Marketplace",
    },
  },
  {
    slug: "fleetsync-logistics-platform",
    name: "FleetSync",
    industry: "Logistics",
    industryIcon: Truck,
    country: "United States",
    engagementModel: "Dedicated Team",
    timeline: "12 months, ongoing",
    teamSize: "6 engineers",
    techStack: [
      { label: "React", icon: SiReact },
      { label: "Go", icon: SiGo },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Docker", icon: SiDocker },
      { label: "AWS", icon: FaAws },
    ],
    summary:
      "A route optimization and fleet telemetry platform for a regional freight operator managing 400+ vehicles.",
    cardResults: [
      "22% fuel cost reduction",
      "Real-time visibility on 400+ vehicles",
      "99.9% platform uptime",
    ],
    challenge:
      "Dispatchers were planning routes manually against static spreadsheets, with no live visibility into vehicle location, delays, or fuel consumption until drivers returned at end of shift.",
    goals: [
      "Give dispatch real-time visibility into the full fleet",
      "Optimize routing to cut fuel and overtime cost",
      "Surface maintenance needs before they cause breakdowns",
    ],
    solution:
      "We built a telemetry ingestion pipeline processing GPS and engine data from onboard devices, paired with a route optimization engine and a live dispatcher dashboard.",
    keyFeatures: [
      "Real-time fleet map and telemetry",
      "Route optimization engine",
      "Predictive maintenance alerts",
      "Driver mobile app for job assignment",
    ],
    security:
      "Device telemetry is authenticated per-vehicle with rotating credentials; dispatcher access is role-scoped by depot.",
    scalability:
      "The ingestion pipeline handles telemetry from the current fleet with headroom tested to 3x vehicle count without added infrastructure.",
    cloudInfrastructure:
      "AWS IoT Core, ECS, Aurora PostgreSQL, Redis for real-time map state.",
    testingProcess:
      "Telemetry pipeline correctness was validated against a shadow fleet of instrumented vehicles for four weeks before full rollout.",
    deploymentStrategy:
      "Rolling deployment across depots, one region at a time, with the legacy spreadsheet process kept as fallback during each region's first two weeks.",
    businessImpact: [
      { label: "Fuel cost", value: "-22%" },
      { label: "On-time delivery", value: "+31%" },
      { label: "Uptime", value: "99.9%" },
    ],
    roi: "Fuel savings alone recovered the annual engagement cost within the first five months of full fleet rollout.",
    testimonial: {
      quote:
        "Dispatch used to find out about a delay when the customer called to complain. Now they see it forming twenty minutes out.",
      role: "COO",
      context: "FleetSync, Regional Freight Operator",
    },
  },
  {
    slug: "ferrum-manufacturing-os",
    name: "Ferrum Manufacturing OS",
    industry: "Manufacturing",
    industryIcon: Factory,
    country: "Germany",
    engagementModel: "Fixed Cost",
    timeline: "10 months",
    teamSize: "6 engineers",
    techStack: [
      { label: "Python", icon: SiPython },
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Docker", icon: SiDocker },
      { label: "IoT" },
      { label: "Azure" },
    ],
    summary:
      "A production-line monitoring and predictive maintenance system for a precision-parts manufacturer running three factory sites.",
    cardResults: [
      "18% less unplanned downtime",
      "3 factory sites unified",
      "200+ machines monitored",
    ],
    challenge:
      "Each of the manufacturer's three sites tracked machine downtime and maintenance on paper or in disconnected spreadsheets, making it impossible to spot cross-site patterns in equipment failure.",
    goals: [
      "Centralize machine health data across three factory sites",
      "Predict maintenance needs before breakdowns stop the line",
      "Give plant managers a single view of production status",
    ],
    solution:
      "We instrumented production-line equipment with IoT sensors feeding a central ingestion pipeline, then built anomaly-detection models flagging machines trending toward failure, surfaced through a plant manager dashboard.",
    keyFeatures: [
      "Cross-site machine health dashboard",
      "Predictive maintenance alerting",
      "Historical downtime analytics",
      "Work-order integration for maintenance teams",
    ],
    security:
      "Factory-floor devices connect over a segmented network with certificate-based device authentication, isolated from corporate IT systems.",
    scalability:
      "The ingestion pipeline is designed to onboard additional factory sites by configuration rather than custom integration work.",
    cloudInfrastructure:
      "Azure IoT Hub, Azure Functions, PostgreSQL, containerized analytics workers.",
    testingProcess:
      "Anomaly-detection models were validated against twelve months of historical failure data before being trusted to generate live maintenance alerts.",
    deploymentStrategy:
      "Piloted at one site for eight weeks, with alert thresholds tuned against real maintenance outcomes before expanding to the remaining two sites.",
    businessImpact: [
      { label: "Unplanned downtime", value: "-18%" },
      { label: "Machines monitored", value: "200+" },
      { label: "Sites unified", value: "3" },
    ],
    roi: "Reduced unplanned downtime across three sites recovered the engagement cost within the first operating year.",
    testimonial: {
      quote:
        "We finally have one answer to 'how is the plant doing today' instead of three different spreadsheets.",
      role: "Head of Plant Operations",
      context: "Ferrum Manufacturing OS",
    },
  },
  {
    slug: "edubridge-lms",
    name: "EduBridge LMS",
    industry: "EdTech",
    industryIcon: GraduationCap,
    country: "Canada",
    engagementModel: "Dedicated Team",
    timeline: "14 months, ongoing",
    teamSize: "9 engineers",
    techStack: [
      { label: "React", icon: SiReact },
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    summary:
      "A learning management system built for a higher-education consortium serving 40,000+ students across member institutions.",
    cardResults: [
      "40,000+ active students",
      "99.9% uptime through peak enrollment",
      "65% faster course publishing",
    ],
    challenge:
      "The consortium's member institutions each ran different, aging LMS platforms, making it difficult to share courses across schools or give students a consistent experience when taking cross-institution credits.",
    goals: [
      "Give students one consistent experience across member institutions",
      "Cut the time faculty spend publishing and updating course content",
      "Handle enrollment-week traffic without downtime",
    ],
    solution:
      "We built a unified LMS with institution-level branding and permissions, a streamlined course-authoring workflow for faculty, and infrastructure load-tested specifically for the consortium's enrollment-week traffic spike.",
    keyFeatures: [
      "Cross-institution course catalog and enrollment",
      "Faculty course-authoring workspace",
      "Student progress and grading dashboard",
      "Institution-level branding and access control",
    ],
    security:
      "Student data is isolated per institution at the data layer, with SSO integration against each member institution's existing identity provider.",
    scalability:
      "The platform is load-tested to 10x normal concurrent users to withstand the predictable enrollment-week traffic spike each semester.",
    cloudInfrastructure:
      "AWS, Aurora PostgreSQL, ElastiCache, CloudFront for static course content.",
    testingProcess:
      "Full-scale load testing simulating enrollment week ran before every semester's enrollment window, in addition to standard CI test suites.",
    deploymentStrategy:
      "Institution-by-institution onboarding, each running in parallel with its legacy LMS for one full semester before full cutover.",
    businessImpact: [
      { label: "Active students", value: "40,000+" },
      { label: "Course publishing time", value: "-65%" },
      { label: "Enrollment-week uptime", value: "99.9%" },
    ],
    roi: "Consolidating licensing costs from multiple legacy LMS platforms into one system offset the majority of the engagement cost within the first two years.",
    testimonial: {
      quote:
        "Enrollment week used to be the week our old system fell over. Now it's just... a busy week.",
      role: "Director of Digital Learning",
      context: "EduBridge Consortium",
    },
  },
];

export type AnimatedMetric = {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
};

export const businessMetrics: AnimatedMetric[] = [
  { label: "Uptime across managed platforms", value: 99.9, decimals: 1, suffix: "%" },
  { label: "Faster operations, on average", value: 60, suffix: "%" },
  { label: "User growth, largest engagement", value: 300, suffix: "%" },
  { label: "Cost reduction, infrastructure", value: 40, suffix: "%" },
  { label: "Users served across platforms", value: 2, suffix: "M+" },
];

export const industriesCovered: string[] = [
  "FinTech",
  "Healthcare",
  "EdTech",
  "Retail",
  "Manufacturing",
  "Logistics",
  "Travel",
  "Government",
  "HRTech",
  "E-commerce",
  "Real Estate",
  "Automotive",
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}

export function getRelatedCaseStudies(slug: string, count = 3) {
  const current = getCaseStudy(slug);
  if (!current) return caseStudies.slice(0, count);
  const others = caseStudies.filter((c) => c.slug !== slug);
  const sameIndustry = others.filter((c) => c.industry === current.industry);
  const rest = others.filter((c) => c.industry !== current.industry);
  return [...sameIndustry, ...rest].slice(0, count);
}
