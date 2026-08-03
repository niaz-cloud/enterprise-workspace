import { pageService } from "@/features/cms/services/page-service";
import type { Content } from "@/features/cms/lib/content";

/** Published section content for a landing page, keyed by section type. */
export type LandingSections = Record<string, Content>;

/**
 * Loads the published sections of a landing page, keyed by type so a fixed
 * Figma component can pick out its own slice.
 *
 * The approved design has to render regardless of what the CMS holds, so this
 * never throws: a missing page, an unpublished section, or an unreachable
 * database all degrade to "no override", and the components fall back to the
 * design's own copy. Duplicate section types keep the first (lowest
 * `displayOrder`) occurrence, since each Figma section appears exactly once.
 */
export async function getLandingSections(slug: string): Promise<LandingSections> {
  try {
    const page = await pageService.getPublishedBySlug(slug);
    if (!page) return {};

    const byType: LandingSections = {};
    for (const section of page.sections) {
      if (!(section.type in byType)) byType[section.type] = section.content;
    }
    return byType;
  } catch (error) {
    console.error(`[cms] Failed to load landing sections for "${slug}":`, error);
    return {};
  }
}
