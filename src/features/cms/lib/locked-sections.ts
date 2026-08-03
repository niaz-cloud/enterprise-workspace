/**
 * Every section type owned by a fixed Figma component.
 *
 * These differ from the generic CMS sections in one important way: they have no
 * entry in `section-renderer.tsx`. They are rendered by the locked components in
 * `src/components/**`, which the client compares against Figma, so their markup
 * cannot change. The definitions here exist only to expose those components'
 * copy and imagery to the admin editor.
 *
 * Client-safe (no Prisma, no Zod).
 */

import { LANDING_SECTION_DEFINITIONS } from "./landing-sections";
import { PRICING_SECTION_DEFINITIONS } from "./pricing-sections";
import { FEATURES_SECTION_DEFINITIONS } from "./features-sections";
import { LANDING_PAGE_2_SECTION_DEFINITIONS } from "./landing-page-2-sections";
import { PRODUCT_FEATURES_SECTION_DEFINITIONS } from "./product-features-sections";
import { SHARED_SECTION_DEFINITIONS } from "./shared-sections";

export const LOCKED_SECTION_DEFINITIONS = {
  ...LANDING_SECTION_DEFINITIONS,
  ...PRICING_SECTION_DEFINITIONS,
  ...FEATURES_SECTION_DEFINITIONS,
  ...LANDING_PAGE_2_SECTION_DEFINITIONS,
  ...PRODUCT_FEATURES_SECTION_DEFINITIONS,
  ...SHARED_SECTION_DEFINITIONS,
};
