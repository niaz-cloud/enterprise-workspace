import type { ComponentType } from "react";

import type { Content } from "@/features/cms/lib/content";
import type { SectionModel } from "@/features/cms/types";
import { HeroRenderer } from "@/features/cms/components/renderers/hero-renderer";
import { StatGridRenderer } from "@/features/cms/components/renderers/stat-grid-renderer";
import { LogoMarqueeRenderer } from "@/features/cms/components/renderers/logo-marquee-renderer";
import { TechGridRenderer } from "@/features/cms/components/renderers/tech-grid-renderer";
import { FeatureGridRenderer } from "@/features/cms/components/renderers/feature-grid-renderer";
import { CtaBannerRenderer } from "@/features/cms/components/renderers/cta-banner-renderer";
import { RichTextRenderer } from "@/features/cms/components/renderers/rich-text-renderer";
import { ProcessRenderer } from "@/features/cms/components/renderers/process-renderer";
import { FaqRenderer } from "@/features/cms/components/renderers/faq-renderer";
import { TestimonialsRenderer } from "@/features/cms/components/renderers/testimonials-renderer";

const RENDERERS: Record<string, ComponentType<{ content: Content }>> = {
  HERO: HeroRenderer,
  STAT_GRID: StatGridRenderer,
  LOGO_MARQUEE: LogoMarqueeRenderer,
  TECH_GRID: TechGridRenderer,
  FEATURE_GRID: FeatureGridRenderer,
  CTA_BANNER: CtaBannerRenderer,
  RICH_TEXT: RichTextRenderer,
  PROCESS: ProcessRenderer,
  FAQ: FaqRenderer,
  TESTIMONIALS: TestimonialsRenderer,
};

export function hasRenderer(type: string): boolean {
  return type in RENDERERS;
}

/** Render a single section by its type. Unknown types render nothing. */
export function SectionRenderer({ section }: { section: SectionModel }) {
  const Renderer = RENDERERS[section.type];
  if (!Renderer) return null;
  return <Renderer content={section.content} />;
}

/** Render an ordered list of sections (already filtered to published upstream). */
export function PageSections({ sections }: { sections: SectionModel[] }) {
  return (
    <>
      {sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </>
  );
}
