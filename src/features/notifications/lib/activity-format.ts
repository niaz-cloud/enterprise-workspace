import type { NotificationModule } from "@/features/notifications/types";

/** Entity strings written to ActivityLog, grouped by module (for filtering). */
export const ENTITIES_FOR_MODULE: Record<NotificationModule, string[]> = {
  CRM: ["Lead"],
  ATS: ["Job", "Application", "Interview"],
  CMS: ["CmsPage", "CmsSection", "CmsSeo", "CompanySetting"],
  BLOG: ["BlogPost", "Category", "Tag", "Author"],
  MEDIA: ["Media", "MediaFolder", "MediaTag"],
  AUTH: ["User"],
  SYSTEM: ["System"],
};

/** Map an ActivityLog entity string to a notification module (best-effort). */
export function moduleForEntity(entity: string): NotificationModule | "OTHER" {
  if (entity === "Lead") return "CRM";
  if (entity === "Job" || entity === "Application" || entity === "Interview") return "ATS";
  if (entity.startsWith("Cms") || entity === "CompanySetting") return "CMS";
  if (entity.startsWith("Media")) return "MEDIA";
  if (entity === "BlogPost" || entity === "Category" || entity === "Tag" || entity === "Author") return "BLOG";
  return "OTHER";
}

const ENTITY_NOUN: Record<string, string> = {
  Lead: "lead",
  Job: "job",
  Application: "application",
  Interview: "interview",
  CmsPage: "page",
  CmsSection: "section",
  CmsSeo: "SEO",
  CompanySetting: "settings",
  BlogPost: "article",
  Category: "category",
  Tag: "tag",
  Author: "author",
  Media: "asset",
  MediaFolder: "folder",
  MediaTag: "tag",
};

/** Human noun for an entity, e.g. "Lead" → "lead". */
export function entityNoun(entity: string): string {
  return ENTITY_NOUN[entity] ?? entity.toLowerCase();
}

/** Humanize an action string, e.g. "lead.status_changed" → "changed status". */
export function humanizeAction(action: string): string {
  const verb = action.includes(".") ? action.slice(action.indexOf(".") + 1) : action;
  const words = verb.replace(/_/g, " ").trim();
  // Prefer natural order for the common "<noun> changed" cases.
  if (words.endsWith(" changed")) return `changed ${words.slice(0, -" changed".length)}`;
  return words;
}
