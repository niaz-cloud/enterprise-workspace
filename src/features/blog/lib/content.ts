/** Helpers for working with block content. Client-safe. */
import type { Block, BlockType } from "@/features/blog/lib/blocks";

export function str(data: Record<string, unknown>, key: string, fallback = ""): string {
  const v = data[key];
  return typeof v === "string" ? v : fallback;
}

export function strList(data: Record<string, unknown>, key: string): string[] {
  const v = data[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

/** Coerce an unknown value into a valid Block[] (best-effort, for reads). */
export function asBlocks(value: unknown): Block[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is Block => !!b && typeof b === "object" && typeof (b as Block).type === "string")
    .map((b) => ({
      id: typeof b.id === "string" ? b.id : "",
      type: b.type as BlockType,
      data: b.data && typeof b.data === "object" ? (b.data as Record<string, unknown>) : {},
    }));
}

/** Flattens block content into plain text (for reading time, excerpt, search). */
export function blocksToText(blocks: Block[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case "heading":
      case "paragraph":
      case "quote":
      case "callout":
        parts.push(str(b.data, "title"), str(b.data, "text"));
        break;
      case "list":
        parts.push(strList(b.data, "items").join(" "));
        break;
      case "code":
        parts.push(str(b.data, "code"));
        break;
      case "table":
        parts.push(strList(b.data, "headers").join(" "));
        break;
      default:
        break;
    }
  }
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export type TocEntry = { id: string; text: string; level: number };

/** Slugify a heading into a stable anchor id. */
export function headingAnchor(text: string, index: number): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base ? `${base}-${index}` : `section-${index}`;
}

/** Extracts headings for a table of contents. */
export function blocksToToc(blocks: Block[]): TocEntry[] {
  const toc: TocEntry[] = [];
  blocks.forEach((b, i) => {
    if (b.type === "heading") {
      const text = str(b.data, "text");
      if (text) {
        const level = typeof b.data.level === "number" ? b.data.level : 2;
        toc.push({ id: headingAnchor(text, i), text, level });
      }
    }
  });
  return toc;
}
