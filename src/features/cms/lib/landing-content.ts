/**
 * Resolves the content for a locked Figma section.
 *
 * The approved design is the fallback: a section's `defaultContent` holds the
 * exact copy and imagery the client signed off on, and anything the admin has
 * not filled in falls back to it. Empty strings and empty repeaters count as
 * "not set" — otherwise clearing a field in the editor would silently collapse
 * part of the design rather than leaving it as approved.
 *
 * Client-safe.
 */

import type { Content } from "./content";
import { LOCKED_SECTION_DEFINITIONS } from "./locked-sections";

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export function landingContent(type: string, content?: Content | null): Content {
  const defaults = (LOCKED_SECTION_DEFINITIONS[type]?.defaultContent ?? {}) as Content;
  if (!content) return defaults;

  const merged: Content = { ...defaults };
  for (const [key, value] of Object.entries(content)) {
    if (isBlank(value)) continue;
    merged[key] = value;
  }
  return merged;
}

/** Pick the published section of `type` out of a page's sections. */
export function findSection(
  sections: { type: string; content: Content }[] | undefined,
  type: string
): Content | undefined {
  return sections?.find((s) => s.type === type)?.content;
}
