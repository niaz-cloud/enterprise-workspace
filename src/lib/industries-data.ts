import {
  HeartPulse,
  Banknote,
  GraduationCap,
  ShoppingBag,
  Factory,
  Truck,
  Plane,
  Home,
  HardHat,
  Landmark,
  ShieldCheck,
  Radio,
  Zap,
  Clapperboard,
  Users,
  Scale,
  Sprout,
  Car,
  ShoppingCart,
  BedDouble,
  type LucideIcon,
} from "lucide-react";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiDotnet,
  SiApachekafka,
  SiRedis,
  SiLaravel,
  SiStripe,
  SiPython,
  SiDocker,
  SiKubernetes,
  SiGo,
  SiTypescript,
} from "react-icons/si";
import { FaAws, FaJava } from "react-icons/fa6";

import type { TechTag } from "@/components/ui/tech-badge";
import type { Testimonial } from "@/components/sections/testimonial-card";
import type { MetricPoint } from "@/lib/case-studies-data";

export type Industry = {
  slug: string;
  name: string;
  icon: LucideIcon;
  overview: string;
  keyChallenges: string[];
  digitalOpportunities: string[];
  solutionsWeBuild: string[];
  recommendedTech: TechTag[];
  integrationCapabilities: string[];
  compliance: string[];
  security: string;
  successMetrics: MetricPoint[];
  testimonial: Testimonial;
  relatedServiceSlugs: string[];
  relatedCaseStudySlug?: string;
};

export const industries: Industry[] = [
  {
    slug: "healthcare",
    name: "Healthcare",
    icon: HeartPulse,
    overview:
      "Patient-facing portals and clinical systems that hold up under real clinical workflows, not just demo data.",
    keyChallenges: [
      "Patient records fragmented across legacy, siloed systems",
      "Interoperability requirements between providers and payers",
      "Strict data-privacy obligations under GDPR and national health regulation",
    ],
    digitalOpportunities: [
      "Unified patient records via FHIR-based interoperability",
      "Telehealth and remote patient monitoring",
      "Automated scheduling and administrative workflows",
    ],
    solutionsWeBuild: [
      "Patient portals and clinician scheduling systems",
      "FHIR-compliant interoperability layers",
      "Remote monitoring and telehealth platforms",
      "Clinical data analytics dashboards",
    ],
    recommendedTech: [
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Azure" },
      { label: "FHIR" },
      { label: "PostgreSQL", icon: SiPostgresql },
    ],
    integrationCapabilities: [
      "HL7/FHIR interoperability with EHR systems",
      "Payer and insurance claims integration",
    ],
    compliance: ["GDPR-aligned data handling", "HIPAA-aligned architecture patterns"],
    security:
      "Patient data is encrypted at rest and in transit, with role-based access scoped to clinical need-to-know and full audit logging of every record access.",
    successMetrics: [
      { label: "No-show rate", value: "-45%" },
      { label: "Clinic systems unified", value: "3" },
      { label: "Booking time", value: "-70%" },
    ],
    testimonial: {
      quote:
        "They understood clinical workflow constraints well enough that our front-desk staff barely needed training on the new system.",
      role: "Director of Operations",
      context: "Multi-Clinic Healthcare Network",
    },
    relatedServiceSlugs: ["custom-software", "cloud-solutions", "qa-testing"],
    relatedCaseStudySlug: "meridian-health-portal",
  },
  {
    slug: "fintech",
    name: "FinTech",
    icon: Banknote,
    overview:
      "Ledger, payments, and reporting systems engineered for correctness first — because in finance, a bug is a liability.",
    keyChallenges: [
      "Real-time settlement replacing legacy batch processing",
      "Regulatory reporting across multiple jurisdictions",
      "Fraud and risk exposure at transaction scale",
    ],
    digitalOpportunities: [
      "Event-sourced ledgers for real-time settlement",
      "Automated regulatory reporting pipelines",
      "Embedded payments and open banking integration",
    ],
    solutionsWeBuild: [
      "Core ledger and payments platforms",
      "Regulatory reporting and audit-trail systems",
      "Fraud detection and risk-scoring pipelines",
      "Open banking API integrations",
    ],
    recommendedTech: [
      { label: "Java", icon: FaJava },
      { label: ".NET", icon: SiDotnet },
      { label: "Kafka", icon: SiApachekafka },
      { label: "Redis", icon: SiRedis },
      { label: "Azure" },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: [
      "Open banking and payment rail integrations",
      "Core banking and settlement network connectivity",
    ],
    compliance: ["PCI DSS-aligned architecture", "SOC 2-ready audit trails"],
    security:
      "Every ledger mutation is append-only and cryptographically chained; production access is brokered through short-lived, audited credentials.",
    successMetrics: [
      { label: "Settlement time", value: "-60%" },
      { label: "Reconciliation errors", value: "-92%" },
      { label: "Infra cost / transaction", value: "-35%" },
    ],
    testimonial: {
      quote:
        "They understood settlement risk well enough to challenge our own assumptions about the migration order.",
      role: "VP of Engineering",
      context: "Payments Infrastructure Provider",
    },
    relatedServiceSlugs: ["custom-software", "cloud-solutions", "devops"],
    relatedCaseStudySlug: "nordic-ledger-fintech-platform",
  },
  {
    slug: "edtech",
    name: "EdTech",
    icon: GraduationCap,
    overview:
      "Learning platforms built for the traffic spikes and cross-institution complexity real education systems face.",
    keyChallenges: [
      "Disparate legacy LMS platforms across institutions",
      "Predictable but extreme enrollment-week traffic spikes",
      "Faculty content-authoring workflows that are slow and error-prone",
    ],
    digitalOpportunities: [
      "Unified cross-institution learning experiences",
      "Self-service course authoring for faculty",
      "Data-driven student progress tracking",
    ],
    solutionsWeBuild: [
      "Learning management systems",
      "Course-authoring and content workflows",
      "Student progress and grading dashboards",
      "SSO integration across institutions",
    ],
    recommendedTech: [
      { label: "React", icon: SiReact },
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: [
      "SSO against institutional identity providers",
      "Student information system (SIS) integration",
    ],
    compliance: ["FERPA-aligned data handling", "GDPR-aligned student data controls"],
    security:
      "Student data is isolated per institution at the data layer, with SSO integration against each institution's existing identity provider.",
    successMetrics: [
      { label: "Active students", value: "40,000+" },
      { label: "Course publishing time", value: "-65%" },
      { label: "Enrollment-week uptime", value: "99.9%" },
    ],
    testimonial: {
      quote: "Enrollment week used to be the week our old system fell over. Now it's just a busy week.",
      role: "Director of Digital Learning",
      context: "Higher-Education Consortium",
    },
    relatedServiceSlugs: ["dedicated-teams", "custom-software", "cloud-solutions"],
    relatedCaseStudySlug: "edubridge-lms",
  },
  {
    slug: "retail",
    name: "Retail",
    icon: ShoppingBag,
    overview:
      "Storefront, inventory, and fulfillment systems built to survive peak sales traffic, not just launch day.",
    keyChallenges: [
      "Legacy storefronts that can't survive peak seasonal traffic",
      "Inventory and fulfillment systems disconnected from sales channels",
      "Rising customer expectation for fast, personalized checkout",
    ],
    digitalOpportunities: [
      "Headless commerce for omnichannel experiences",
      "Real-time inventory synchronization",
      "Personalization driven by first-party data",
    ],
    solutionsWeBuild: [
      "Headless storefronts and checkout flows",
      "Inventory and order-management systems",
      "Loyalty and personalization engines",
      "POS and e-commerce channel integration",
    ],
    recommendedTech: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Laravel", icon: SiLaravel },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "Stripe", icon: SiStripe },
      { label: "PostgreSQL", icon: SiPostgresql },
    ],
    integrationCapabilities: [
      "POS and warehouse management integration",
      "Payment gateway and tax engine integration",
    ],
    compliance: ["PCI DSS-aligned payment handling"],
    security:
      "Payment data is routed directly through PCI-compliant processors; customer accounts use scoped, rate-limited authentication.",
    successMetrics: [
      { label: "Page load time", value: "-71%" },
      { label: "Conversion rate", value: "+18%" },
      { label: "Peak-season uptime", value: "100%" },
    ],
    testimonial: {
      quote: "We went into our biggest sales weekend on a platform that had never handled that load — it didn't blink.",
      role: "Head of E-commerce",
      context: "Multi-Channel Retail Group",
    },
    relatedServiceSlugs: ["web-development", "custom-software", "cloud-solutions"],
    relatedCaseStudySlug: "urbancart-marketplace",
  },
  {
    slug: "manufacturing",
    name: "Manufacturing",
    icon: Factory,
    overview:
      "Production-line monitoring and predictive maintenance systems that turn machine data into fewer breakdowns.",
    keyChallenges: [
      "Machine health data trapped in paper logs and spreadsheets",
      "No cross-site visibility across multiple factory locations",
      "Reactive maintenance causing costly unplanned downtime",
    ],
    digitalOpportunities: [
      "IoT-based production-line monitoring",
      "Predictive maintenance from sensor data",
      "Unified cross-site operations dashboards",
    ],
    solutionsWeBuild: [
      "Production-line monitoring platforms",
      "Predictive maintenance and anomaly detection",
      "Cross-site plant management dashboards",
      "Work-order and maintenance system integration",
    ],
    recommendedTech: [
      { label: "IoT" },
      { label: "Python", icon: SiPython },
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Azure" },
      { label: "Docker", icon: SiDocker },
    ],
    integrationCapabilities: [
      "SCADA and industrial IoT device integration",
      "ERP and work-order system connectivity",
    ],
    compliance: ["ISO 27001-aligned operational security practices"],
    security:
      "Factory-floor devices connect over a segmented network with certificate-based device authentication, isolated from corporate IT systems.",
    successMetrics: [
      { label: "Unplanned downtime", value: "-18%" },
      { label: "Machines monitored", value: "200+" },
      { label: "Sites unified", value: "3" },
    ],
    testimonial: {
      quote: "We finally have one answer to 'how is the plant doing today' instead of three different spreadsheets.",
      role: "Head of Plant Operations",
      context: "Precision Parts Manufacturer",
    },
    relatedServiceSlugs: ["ai-ml", "data-engineering", "cloud-solutions"],
    relatedCaseStudySlug: "ferrum-manufacturing-os",
  },
  {
    slug: "logistics",
    name: "Logistics",
    icon: Truck,
    overview:
      "Fleet telemetry and route-optimization systems that give dispatch real-time visibility instead of end-of-shift surprises.",
    keyChallenges: [
      "Manual route planning against static spreadsheets",
      "No real-time visibility into fleet location or delays",
      "Reactive vehicle maintenance causing breakdowns mid-route",
    ],
    digitalOpportunities: [
      "Real-time fleet telemetry and dispatch dashboards",
      "Route optimization to cut fuel and overtime cost",
      "Predictive vehicle maintenance",
    ],
    solutionsWeBuild: [
      "Fleet telemetry and tracking platforms",
      "Route optimization engines",
      "Driver mobile apps for job assignment",
      "Predictive maintenance alerting",
    ],
    recommendedTech: [
      { label: "React", icon: SiReact },
      { label: "Go", icon: SiGo },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Docker", icon: SiDocker },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: [
      "Telematics and onboard device integration",
      "Warehouse and freight management system connectivity",
    ],
    compliance: ["Data handling aligned to regional transport data regulation"],
    security:
      "Device telemetry is authenticated per-vehicle with rotating credentials; dispatcher access is role-scoped by depot.",
    successMetrics: [
      { label: "Fuel cost", value: "-22%" },
      { label: "On-time delivery", value: "+31%" },
      { label: "Platform uptime", value: "99.9%" },
    ],
    testimonial: {
      quote: "Dispatch used to find out about a delay when the customer called to complain. Now they see it forming twenty minutes out.",
      role: "COO",
      context: "Regional Freight Operator",
    },
    relatedServiceSlugs: ["custom-software", "mobile-development", "data-engineering"],
    relatedCaseStudySlug: "fleetsync-logistics-platform",
  },
  {
    slug: "travel",
    name: "Travel",
    icon: Plane,
    overview:
      "Booking, itinerary, and loyalty platforms built to handle seasonal demand spikes without falling over.",
    keyChallenges: [
      "Booking systems that can't handle seasonal demand spikes",
      "Fragmented data across booking, loyalty, and support systems",
      "Real-time inventory sync with third-party suppliers (GDS, OTAs)",
    ],
    digitalOpportunities: [
      "Real-time inventory and pricing integration",
      "Personalized itinerary and loyalty experiences",
      "Self-service rebooking and support automation",
    ],
    solutionsWeBuild: [
      "Booking and reservation platforms",
      "Loyalty and rewards systems",
      "GDS/OTA integration layers",
      "Customer self-service portals",
    ],
    recommendedTech: [
      { label: "React", icon: SiReact },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Redis", icon: SiRedis },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: [
      "GDS and OTA channel integration",
      "Payment and multi-currency processing",
    ],
    compliance: ["PCI DSS-aligned payment handling"],
    security:
      "Booking and payment flows are isolated behind a PCI-scoped service boundary, with rate-limited access to prevent inventory scraping and abuse.",
    successMetrics: [
      { label: "Peak-season uptime", value: "99.9%" },
      { label: "Booking completion rate", value: "+24%" },
      { label: "Support ticket volume", value: "-30%" },
    ],
    testimonial: {
      quote: "Our booking platform used to be the bottleneck during peak season. Now it's the thing that keeps up with everything else.",
      role: "Head of Digital",
      context: "Travel & Hospitality Group",
    },
    relatedServiceSlugs: ["web-development", "cloud-solutions", "qa-testing"],
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    icon: Home,
    overview:
      "Listing, CRM, and transaction platforms that make property search and deal management feel modern.",
    keyChallenges: [
      "Listing data fragmented across MLS feeds and internal systems",
      "Manual, paper-heavy transaction and document workflows",
      "Poor search and discovery experience for buyers and renters",
    ],
    digitalOpportunities: [
      "Unified listing search with rich filtering",
      "Digital transaction and e-signature workflows",
      "CRM automation for agent pipelines",
    ],
    solutionsWeBuild: [
      "Property listing and search platforms",
      "Agent CRM and pipeline tools",
      "Digital transaction and document workflows",
      "MLS and third-party listing integrations",
    ],
    recommendedTech: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
      { label: "Stripe", icon: SiStripe },
    ],
    integrationCapabilities: ["MLS and listing feed integration", "E-signature and document workflow integration"],
    compliance: ["Regional real-estate data disclosure regulation alignment"],
    security:
      "Transaction documents and personal data are encrypted at rest, with access scoped per deal and per agent role.",
    successMetrics: [
      { label: "Search-to-inquiry time", value: "-40%" },
      { label: "Agent productivity", value: "+25%" },
      { label: "Listings unified", value: "10,000+" },
    ],
    testimonial: {
      quote: "Agents stopped fighting the CRM and started using it — that alone changed our pipeline visibility.",
      role: "VP of Sales Operations",
      context: "Regional Real Estate Brokerage",
    },
    relatedServiceSlugs: ["web-development", "custom-software", "erp-crm"],
  },
  {
    slug: "construction",
    name: "Construction",
    icon: HardHat,
    overview:
      "Project management and site-monitoring systems that connect the field to the office in real time.",
    keyChallenges: [
      "Project status tracked across disconnected spreadsheets and email",
      "Limited real-time visibility into site progress and safety",
      "Manual reconciliation between budgets, procurement, and site work",
    ],
    digitalOpportunities: [
      "Real-time project and site-progress dashboards",
      "IoT-based equipment and safety monitoring",
      "Digital procurement and budget tracking",
    ],
    solutionsWeBuild: [
      "Project management and scheduling platforms",
      "Site monitoring and safety dashboards",
      "Procurement and budget tracking tools",
      "Subcontractor collaboration portals",
    ],
    recommendedTech: [
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Azure" },
      { label: "IoT" },
      { label: "PostgreSQL", icon: SiPostgresql },
    ],
    integrationCapabilities: ["BIM and project-scheduling tool integration", "Procurement and ERP connectivity"],
    compliance: ["Site safety and regulatory reporting alignment"],
    security:
      "Site and project data access is scoped by role and project assignment, with full audit trails on budget and procurement changes.",
    successMetrics: [
      { label: "Reporting time", value: "-50%" },
      { label: "Site incident visibility", value: "Real-time" },
      { label: "Budget variance detection", value: "-30% lag" },
    ],
    testimonial: {
      quote: "We used to find out about a budget overrun a month after it happened. Now it's flagged the week it starts.",
      role: "Director of Project Delivery",
      context: "Commercial Construction Firm",
    },
    relatedServiceSlugs: ["custom-software", "mobile-development", "data-engineering"],
  },
  {
    slug: "government",
    name: "Government",
    icon: Landmark,
    overview:
      "Citizen-facing services and case-management systems built to public-sector security and accessibility standards.",
    keyChallenges: [
      "Legacy case-management systems slowing citizen services",
      "Strict accessibility and procurement compliance requirements",
      "Data security expectations for citizen and public records",
    ],
    digitalOpportunities: [
      "Citizen-facing digital service portals",
      "Case-management modernization",
      "Secure inter-agency data sharing",
    ],
    solutionsWeBuild: [
      "Citizen service and case-management portals",
      "Digital forms and permit-application systems",
      "Inter-agency data-sharing platforms",
      "Legacy system modernization",
    ],
    recommendedTech: [
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Azure" },
      { label: "OAuth2/OIDC" },
    ],
    integrationCapabilities: ["National ID and digital-identity integration", "Inter-agency system connectivity"],
    compliance: ["WCAG 2.1 AA accessibility alignment", "GDPR-aligned citizen data handling"],
    security:
      "Citizen data access is role-scoped and fully audited, with architecture reviewed against public-sector security baselines before go-live.",
    successMetrics: [
      { label: "Service processing time", value: "-40%" },
      { label: "Digital adoption rate", value: "+55%" },
      { label: "Accessibility compliance", value: "WCAG 2.1 AA" },
    ],
    testimonial: {
      quote: "Citizens can now complete in minutes online what used to require an in-person visit and a paper form.",
      role: "Head of Digital Services",
      context: "Municipal Government Agency",
    },
    relatedServiceSlugs: ["legacy-modernization", "custom-software", "it-consulting"],
  },
  {
    slug: "insurance",
    name: "Insurance",
    icon: ShieldCheck,
    overview:
      "Policy administration and claims platforms engineered for accuracy, auditability, and faster claims resolution.",
    keyChallenges: [
      "Policy and claims data split across legacy administration systems",
      "Slow, manual claims adjudication processes",
      "Fraud exposure at scale without automated risk scoring",
    ],
    digitalOpportunities: [
      "Automated claims intake and adjudication",
      "Real-time fraud and risk scoring",
      "Self-service policy management portals",
    ],
    solutionsWeBuild: [
      "Policy administration systems",
      "Claims intake and adjudication platforms",
      "Fraud detection and risk-scoring pipelines",
      "Broker and agent portals",
    ],
    recommendedTech: [
      { label: "Java", icon: FaJava },
      { label: ".NET", icon: SiDotnet },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Azure" },
      { label: "Kafka", icon: SiApachekafka },
    ],
    integrationCapabilities: ["Reinsurance and underwriting system integration", "Payment and claims-payout processing"],
    compliance: ["Solvency and regulatory reporting alignment", "GDPR-aligned policyholder data handling"],
    security:
      "Policyholder and claims data are encrypted at rest, with access scoped by role and every claim decision fully auditable.",
    successMetrics: [
      { label: "Claims processing time", value: "-38%" },
      { label: "Fraud flagged pre-payout", value: "+3x" },
      { label: "Policyholder self-service adoption", value: "+50%" },
    ],
    testimonial: {
      quote: "Claims that used to take two weeks to adjudicate now clear in days, with a better audit trail than before.",
      role: "Head of Claims Operations",
      context: "Regional Insurance Provider",
    },
    relatedServiceSlugs: ["custom-software", "ai-ml", "cloud-solutions"],
  },
  {
    slug: "telecommunication",
    name: "Telecommunication",
    icon: Radio,
    overview:
      "Billing, provisioning, and network-operations platforms built to handle carrier-grade transaction volume.",
    keyChallenges: [
      "Legacy billing and provisioning systems that can't scale",
      "Fragmented customer data across billing, support, and network systems",
      "Network operations visibility spread across disconnected tools",
    ],
    digitalOpportunities: [
      "Real-time billing and usage-based pricing",
      "Unified customer data and self-service portals",
      "Network operations and incident dashboards",
    ],
    solutionsWeBuild: [
      "Billing and provisioning platforms",
      "Customer self-service portals",
      "Network operations dashboards",
      "Usage analytics and reporting pipelines",
    ],
    recommendedTech: [
      { label: "Go", icon: SiGo },
      { label: "Kafka", icon: SiApachekafka },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Docker", icon: SiDocker },
      { label: "Kubernetes", icon: SiKubernetes },
    ],
    integrationCapabilities: ["OSS/BSS system integration", "Network element and provisioning system connectivity"],
    compliance: ["Data retention and lawful-intercept regulation alignment"],
    security:
      "Customer and usage data is partitioned per tenant, with network-operations access scoped to on-call rotation and fully logged.",
    successMetrics: [
      { label: "Billing accuracy", value: "+99.9%" },
      { label: "Customer support deflection", value: "+35%" },
      { label: "Network incident response", value: "-45% time" },
    ],
    testimonial: {
      quote: "Our billing platform now handles usage-based pricing changes we couldn't even attempt on the old system.",
      role: "VP of Network Operations",
      context: "Regional Telecom Operator",
    },
    relatedServiceSlugs: ["custom-software", "devops", "data-engineering"],
  },
  {
    slug: "energy",
    name: "Energy",
    icon: Zap,
    overview:
      "Grid monitoring and asset-management systems that turn field telemetry into operational decisions.",
    keyChallenges: [
      "Distributed field assets with limited real-time monitoring",
      "Manual reporting for regulatory and sustainability requirements",
      "Legacy SCADA systems disconnected from modern analytics",
    ],
    digitalOpportunities: [
      "Real-time grid and asset monitoring",
      "Predictive maintenance for field equipment",
      "Automated sustainability and regulatory reporting",
    ],
    solutionsWeBuild: [
      "Grid and asset monitoring platforms",
      "Predictive maintenance systems",
      "Regulatory and sustainability reporting tools",
      "Field technician mobile applications",
    ],
    recommendedTech: [
      { label: "Python", icon: SiPython },
      { label: "IoT" },
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Azure" },
    ],
    integrationCapabilities: ["SCADA and field-device integration", "Regulatory reporting system connectivity"],
    compliance: ["Grid reliability and environmental reporting alignment"],
    security:
      "Field telemetry connects over a segmented network with certificate-based device authentication, isolated from corporate systems.",
    successMetrics: [
      { label: "Unplanned outage response", value: "-30%" },
      { label: "Assets monitored", value: "1,000+" },
      { label: "Reporting time", value: "-55%" },
    ],
    testimonial: {
      quote: "We went from finding out about equipment failures reactively to catching most of them a week in advance.",
      role: "Head of Grid Operations",
      context: "Regional Energy Provider",
    },
    relatedServiceSlugs: ["ai-ml", "data-engineering", "cloud-solutions"],
  },
  {
    slug: "media",
    name: "Media",
    icon: Clapperboard,
    overview:
      "Content platforms and subscription systems built for high-traffic publishing and streaming workloads.",
    keyChallenges: [
      "Content platforms that can't handle traffic spikes on breaking stories",
      "Fragmented subscription, paywall, and rights-management systems",
      "Slow publishing workflows across editorial teams",
    ],
    digitalOpportunities: [
      "Headless CMS for fast, flexible publishing",
      "Subscription and paywall optimization",
      "Personalized content recommendations",
    ],
    solutionsWeBuild: [
      "Headless content and publishing platforms",
      "Subscription and paywall systems",
      "Content recommendation engines",
      "Rights and licensing management tools",
    ],
    recommendedTech: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "AWS", icon: FaAws },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Redis", icon: SiRedis },
    ],
    integrationCapabilities: ["CDN and video-streaming integration", "Payment and subscription billing integration"],
    compliance: ["GDPR-aligned subscriber data handling"],
    security:
      "Subscriber and payment data is isolated behind a PCI-scoped boundary, with editorial access scoped by team and publishing role.",
    successMetrics: [
      { label: "Page load under peak traffic", value: "-65%" },
      { label: "Subscriber conversion", value: "+22%" },
      { label: "Publishing turnaround", value: "-50%" },
    ],
    testimonial: {
      quote: "Our breaking-news traffic spikes used to be a war room event. Now the platform just absorbs it.",
      role: "Head of Digital Product",
      context: "Digital Media Publisher",
    },
    relatedServiceSlugs: ["web-development", "cloud-solutions", "data-engineering"],
  },
  {
    slug: "hrtech",
    name: "HRTech",
    icon: Users,
    overview:
      "Workforce management and recruitment platforms that make HR data useful instead of buried in spreadsheets.",
    keyChallenges: [
      "Employee data scattered across payroll, HRIS, and spreadsheets",
      "Manual, slow recruitment and onboarding workflows",
      "Limited workforce analytics for leadership decisions",
    ],
    digitalOpportunities: [
      "Unified employee data and self-service portals",
      "Recruitment pipeline automation",
      "Workforce analytics for retention and planning",
    ],
    solutionsWeBuild: [
      "HRIS and workforce management platforms",
      "Recruitment and applicant-tracking systems",
      "Employee self-service portals",
      "Workforce analytics dashboards",
    ],
    recommendedTech: [
      { label: "React", icon: SiReact },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "TypeScript", icon: SiTypescript },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: ["Payroll and benefits-provider integration", "SSO and identity-provider integration"],
    compliance: ["GDPR-aligned employee data handling"],
    security:
      "Employee records are access-scoped by role and department, with full audit logging on sensitive HR data access.",
    successMetrics: [
      { label: "Time-to-hire", value: "-35%" },
      { label: "Onboarding completion time", value: "-50%" },
      { label: "HR self-service adoption", value: "+60%" },
    ],
    testimonial: {
      quote: "HR stopped being the department people avoided calling and started being a portal people actually used.",
      role: "VP of People Operations",
      context: "Multi-Country Employer",
    },
    relatedServiceSlugs: ["custom-software", "web-development", "erp-crm"],
  },
  {
    slug: "legaltech",
    name: "LegalTech",
    icon: Scale,
    overview:
      "Matter-management and document-automation systems that cut the administrative drag on legal work.",
    keyChallenges: [
      "Matter and document management spread across disconnected tools",
      "Manual contract review and drafting workflows",
      "Strict confidentiality and data-handling requirements",
    ],
    digitalOpportunities: [
      "Matter-management and case-tracking platforms",
      "Document automation and contract-review tooling",
      "Secure client collaboration portals",
    ],
    solutionsWeBuild: [
      "Matter and case-management systems",
      "Document automation platforms",
      "Client collaboration portals",
      "E-discovery and document-review tools",
    ],
    recommendedTech: [
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Azure" },
      { label: "TypeScript", icon: SiTypescript },
    ],
    integrationCapabilities: ["Document management and e-signature integration", "Billing and time-tracking integration"],
    compliance: ["Attorney-client confidentiality-aligned data handling", "GDPR-aligned client data handling"],
    security:
      "Client matters are access-scoped per case team, with full audit trails and encryption at rest for all confidential documents.",
    successMetrics: [
      { label: "Document review time", value: "-40%" },
      { label: "Matter turnaround", value: "-25%" },
      { label: "Client portal adoption", value: "+45%" },
    ],
    testimonial: {
      quote: "Associates get contract review time back that used to disappear into manual document comparison.",
      role: "Director of Legal Operations",
      context: "Corporate Legal Services Firm",
    },
    relatedServiceSlugs: ["custom-software", "it-consulting", "cloud-solutions"],
  },
  {
    slug: "agriculture",
    name: "Agriculture",
    icon: Sprout,
    overview:
      "Farm-management and precision-agriculture platforms that turn field sensor data into yield decisions.",
    keyChallenges: [
      "Field data collected manually with little real-time visibility",
      "Inefficient water, fertilizer, and resource allocation",
      "Supply-chain traceability requirements from buyers and regulators",
    ],
    digitalOpportunities: [
      "IoT-based soil and crop monitoring",
      "Precision resource allocation and yield forecasting",
      "Farm-to-buyer supply-chain traceability",
    ],
    solutionsWeBuild: [
      "Farm-management platforms",
      "IoT sensor monitoring and analytics",
      "Yield forecasting and resource-planning tools",
      "Supply-chain traceability systems",
    ],
    recommendedTech: [
      { label: "Python", icon: SiPython },
      { label: "IoT" },
      { label: "React", icon: SiReact },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: ["Field sensor and weather-data integration", "Supply-chain and buyer system connectivity"],
    compliance: ["Food-safety traceability regulation alignment"],
    security:
      "Field device data is authenticated per-sensor, with farm-level data access scoped to the operator and their designated agronomists.",
    successMetrics: [
      { label: "Water usage", value: "-20%" },
      { label: "Yield forecasting accuracy", value: "+30%" },
      { label: "Fields monitored", value: "5,000+ hectares" },
    ],
    testimonial: {
      quote: "We're making irrigation decisions from real field data now instead of a gut feeling and a rain forecast.",
      role: "Head of Farm Operations",
      context: "Commercial Agriculture Cooperative",
    },
    relatedServiceSlugs: ["ai-ml", "data-engineering", "mobile-development"],
  },
  {
    slug: "automotive",
    name: "Automotive",
    icon: Car,
    overview:
      "Connected-vehicle and dealership platforms bridging manufacturing floor data with the customer experience.",
    keyChallenges: [
      "Connected-vehicle data underused for service and safety insight",
      "Dealership and manufacturer systems poorly integrated",
      "Manufacturing quality data disconnected from field performance",
    ],
    digitalOpportunities: [
      "Connected-vehicle telemetry and predictive service",
      "Unified dealership management platforms",
      "Manufacturing-to-field quality feedback loops",
    ],
    solutionsWeBuild: [
      "Connected-vehicle telemetry platforms",
      "Dealership management systems",
      "Predictive service and maintenance tools",
      "Manufacturing quality-analytics dashboards",
    ],
    recommendedTech: [
      { label: "Python", icon: SiPython },
      { label: "IoT" },
      { label: ".NET", icon: SiDotnet },
      { label: "React", icon: SiReact },
      { label: "Docker", icon: SiDocker },
    ],
    integrationCapabilities: ["Vehicle telematics integration", "Dealership and CRM system connectivity"],
    compliance: ["Vehicle data privacy regulation alignment"],
    security:
      "Vehicle telemetry is authenticated per-device with rotating credentials, and customer driving data is anonymized before analytics processing.",
    successMetrics: [
      { label: "Predictive service accuracy", value: "+40%" },
      { label: "Dealership process time", value: "-30%" },
      { label: "Vehicles connected", value: "50,000+" },
    ],
    testimonial: {
      quote: "We can now flag a likely service need before the driver notices anything is wrong.",
      role: "Head of Connected Services",
      context: "Automotive Manufacturer",
    },
    relatedServiceSlugs: ["ai-ml", "data-engineering", "custom-software"],
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    icon: ShoppingCart,
    overview:
      "Multi-vendor marketplace and direct-to-consumer platforms engineered for conversion and peak-load reliability.",
    keyChallenges: [
      "Storefronts that slow down exactly when traffic peaks",
      "Multi-vendor payouts and commission handling at scale",
      "Cart abandonment driven by slow or clunky checkout",
    ],
    digitalOpportunities: [
      "Server-rendered storefronts for speed and SEO",
      "Multi-vendor marketplace infrastructure",
      "Checkout and payment-flow optimization",
    ],
    solutionsWeBuild: [
      "Multi-vendor marketplace platforms",
      "Direct-to-consumer storefronts",
      "Vendor payout and commission systems",
      "Checkout and payments optimization",
    ],
    recommendedTech: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "Stripe", icon: SiStripe },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: ["Payment gateway and vendor payout integration", "Warehouse and fulfillment integration"],
    compliance: ["PCI DSS-aligned payment handling"],
    security:
      "PCI scope is minimized by routing payment data directly through compliant processors; vendor accounts use scoped API tokens.",
    successMetrics: [
      { label: "Page load time", value: "-71%" },
      { label: "Active sellers", value: "+300%" },
      { label: "Checkout conversion", value: "+18%" },
    ],
    testimonial: {
      quote: "We went into our biggest sales weekend of the year on a platform that had never handled that kind of load before — it didn't blink.",
      role: "Head of E-commerce",
      context: "Multi-Vendor Marketplace",
    },
    relatedServiceSlugs: ["web-development", "custom-software", "cloud-solutions"],
    relatedCaseStudySlug: "urbancart-marketplace",
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    icon: BedDouble,
    overview:
      "Booking, property-management, and guest-experience platforms built around occupancy peaks, not average load.",
    keyChallenges: [
      "Property-management systems disconnected from booking channels",
      "Manual guest communication and service workflows",
      "Rate and inventory management across many distribution channels",
    ],
    digitalOpportunities: [
      "Channel-manager integrated booking platforms",
      "Automated guest communication and service requests",
      "Dynamic pricing and revenue management",
    ],
    solutionsWeBuild: [
      "Booking and property-management platforms",
      "Guest experience and service-request apps",
      "Channel-manager and OTA integrations",
      "Revenue-management and dynamic pricing tools",
    ],
    recommendedTech: [
      { label: "Next.js", icon: SiNextdotjs },
      { label: "Node.js", icon: SiNodedotjs },
      { label: "PostgreSQL", icon: SiPostgresql },
      { label: "Stripe", icon: SiStripe },
      { label: "AWS", icon: FaAws },
    ],
    integrationCapabilities: ["Channel manager and OTA integration", "Payment and multi-currency processing"],
    compliance: ["PCI DSS-aligned payment handling"],
    security:
      "Guest and payment data is routed through PCI-scoped services, with staff access to guest records scoped by property and role.",
    successMetrics: [
      { label: "Direct booking rate", value: "+28%" },
      { label: "Occupancy-peak uptime", value: "99.9%" },
      { label: "Guest service response time", value: "-40%" },
    ],
    testimonial: {
      quote: "Our booking engine finally competes with the OTAs instead of just feeding them commission.",
      role: "Director of Revenue Management",
      context: "Boutique Hotel Group",
    },
    relatedServiceSlugs: ["web-development", "custom-software", "cloud-solutions"],
  },
];

export function getIndustry(slug: string) {
  return industries.find((i) => i.slug === slug);
}
