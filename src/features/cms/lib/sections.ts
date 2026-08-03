/**
 * Registry for CMS sections rendered by the approved Figma components.
 * Layout and presentation are intentionally absent: administrators can edit
 * content and media, while the frontend retains its locked markup and styles.
 */

import { LOCKED_SECTION_DEFINITIONS } from "./locked-sections";

export type SectionScalarType = "text" | "textarea" | "richtext" | "list" | "image";

export type RepeaterSubField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "image";
  placeholder?: string;
};

export type SectionField =
  | {
      key: string;
      label: string;
      type: SectionScalarType;
      placeholder?: string;
      help?: string;
    }
  | {
      key: string;
      label: string;
      type: "repeater";
      itemLabel: string;
      fields: RepeaterSubField[];
    };

export type SectionDefinition = {
  type: string;
  label: string;
  description: string;
  fields: SectionField[];
  defaultContent: Record<string, unknown>;
};

export const SECTION_DEFINITIONS: Record<string, SectionDefinition> =
  LOCKED_SECTION_DEFINITIONS;

export const SECTION_TYPES = Object.keys(SECTION_DEFINITIONS);

export function isLockedSection(type: string): boolean {
  return type in LOCKED_SECTION_DEFINITIONS;
}

export function getSectionDefinition(type: string): SectionDefinition | undefined {
  return SECTION_DEFINITIONS[type];
}

export function sectionLabel(type: string): string {
  return SECTION_DEFINITIONS[type]?.label ?? type;
}
