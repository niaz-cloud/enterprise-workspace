/** Typed accessors for a section's validated JSON content. Client-safe. */

export type Content = Record<string, unknown>;

export function str(content: Content, key: string, fallback = ""): string {
  const v = content[key];
  return typeof v === "string" ? v : fallback;
}

export function list(content: Content, key: string): string[] {
  const v = content[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

export function rows(content: Content, key: string): Content[] {
  const v = content[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is Content => !!x && typeof x === "object");
}

/** Parse a numeric prefix out of a value like "120" or "99%". */
export function num(value: string): number {
  const match = value.match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
}
