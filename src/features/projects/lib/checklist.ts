import type { ChecklistItem } from "@/features/projects/types";

/** Coerce a stored checklist JSON value into a typed array. Client-safe. */
export function asChecklist(value: unknown): ChecklistItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      id: typeof x.id === "string" ? x.id : "",
      text: typeof x.text === "string" ? x.text : "",
      done: x.done === true,
    }));
}
