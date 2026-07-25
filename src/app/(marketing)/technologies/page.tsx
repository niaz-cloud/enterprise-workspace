import type { Metadata } from "next";
import { Globe, Smartphone, CloudCog, BrainCog, Workflow, Building2 } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeatureCard, type FeatureCardData } from "@/components/ui/feature-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CtaBand } from "@/components/sections/cta-band";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Technologies",
  description:
    "The modern technology stack behind everything we build — web, mobile, cloud, AI/ML, DevOps and enterprise platforms, chosen for scale, reliability and long-term maintainability.",
  alternates: { canonical: "/technologies" },
  openGraph: {
    title: `Technologies | ${siteConfig.name}`,
    description: "Modern web, mobile, cloud, AI/ML, DevOps and enterprise platforms we build on.",
    url: `${siteConfig.url}/technologies`,
  },
};

const stack: FeatureCardData[] = [
  {
    icon: Globe,
    title: "Modern Web Technologies",
    description: "Fast, accessible, SEO-ready web applications built on a component-driven architecture.",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "GraphQL"],
  },
  {
    icon: Smartphone,
    title: "Mobile Technologies",
    description: "Native-feel apps for iOS and Android from a single, maintainable codebase.",
    items: ["React Native", "Flutter", "Swift", "Kotlin", "Expo"],
  },
  {
    icon: CloudCog,
    title: "Cloud Platforms",
    description: "Resilient, elastic infrastructure that scales with demand and stays observable.",
    items: ["AWS", "Google Cloud", "Azure", "Kubernetes", "Terraform", "Cloudflare"],
  },
  {
    icon: BrainCog,
    title: "AI & Machine Learning",
    description: "Applied ML and LLM integration grounded in your data, from prototype to production.",
    items: ["Python", "PyTorch", "TensorFlow", "LangChain", "OpenAI", "Hugging Face"],
  },
  {
    icon: Workflow,
    title: "DevOps & Automation",
    description: "Continuous delivery, infrastructure-as-code and release discipline built in from day one.",
    items: ["Docker", "GitHub Actions", "Jenkins", "Prometheus", "Grafana", "ArgoCD"],
  },
  {
    icon: Building2,
    title: "Enterprise Solutions",
    description: "Secure, compliant systems that integrate with the platforms your business already runs on.",
    items: ["PostgreSQL", "Kafka", "Elasticsearch", "SAP", "Salesforce", "Snowflake"],
  },
];

export default function TechnologiesPage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pt-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Solutions" },
            { label: "Technologies" },
          ]}
        />
      </div>

      <PageHeader
        eyebrow="Technologies"
        title="The stack behind everything we build"
        description="We choose technologies for scale, reliability and long-term maintainability — not hype. Here is the modern toolkit our teams use across every engagement."
      />

      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Stack"
            title="Proven tools across the full delivery lifecycle"
            description="From the first line of front-end code to production observability, every layer is covered by battle-tested technology."
          />
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stack.map((card) => (
              <FeatureCard key={card.title} card={card} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Not sure which stack fits your product?"
        description="Tell us about your goals and constraints. We'll recommend an architecture and technology set built for where you're headed — not just where you are today."
        primaryLabel="Schedule a Consultation"
        primaryHref="/contact"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </>
  );
}
