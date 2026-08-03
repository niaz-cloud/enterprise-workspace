import type { Role } from "@/generated/prisma/client";

/**
 * Local string-literal roles that mirror the Prisma `Role` enum. Defined here
 * (rather than importing the enum value) so this module stays free of the
 * Prisma runtime and can be safely imported by Client Components. The
 * `satisfies` check keeps these values in sync with the Prisma enum type.
 */
export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  MARKETING: "MARKETING",
  HR: "HR",
  CONTENT_EDITOR: "CONTENT_EDITOR",
  // Phase 10 — Project Management & Client Portal
  PROJECT_MANAGER: "PROJECT_MANAGER",
  TEAM_LEAD: "TEAM_LEAD",
  DEVELOPER: "DEVELOPER",
  QA: "QA",
  DESIGNER: "DESIGNER",
  BUSINESS_ANALYST: "BUSINESS_ANALYST",
  CLIENT: "CLIENT",
} as const satisfies Record<string, Role>;

/**
 * Fine-grained permissions. Route/feature gates check a permission rather than
 * a role directly, so later phases can grant a permission to more roles without
 * touching every guard. Add new permissions here as modules come online.
 */
export const PERMISSIONS = {
  ACCESS_DASHBOARD: "access:dashboard",
  MANAGE_LEADS: "manage:leads",
  MANAGE_CAREERS: "manage:careers",
  MANAGE_CMS: "manage:cms",
  MANAGE_PAGES: "manage:pages",
  MANAGE_SEO: "manage:seo",
  MEDIA_VIEW: "media:view",
  MEDIA_UPLOAD: "media:upload",
  MEDIA_EDIT: "media:edit",
  MEDIA_DELETE: "media:delete",
  MANAGE_BLOG: "manage:blog",
  PUBLISH_BLOG: "publish:blog",
  DELETE_BLOG: "delete:blog",
  MANAGE_CATEGORIES: "manage:categories",
  MANAGE_TAGS: "manage:tags",
  MANAGE_NEWSLETTER: "manage:newsletter",
  MANAGE_SETTINGS: "manage:settings",
  MANAGE_USERS: "manage:users",
  // Analytics aggregates data across every module, so it is gated separately
  // from ACCESS_DASHBOARD (which every admin role holds).
  VIEW_ANALYTICS: "view:analytics",
  EXPORT_ANALYTICS: "export:analytics",
  // Phase 10 — Project Management
  MANAGE_PROJECTS: "manage:projects",
  MANAGE_CLIENTS: "manage:clients",
  VIEW_PROJECTS: "view:projects",
  MANAGE_TASKS: "manage:tasks",
  CLIENT_PORTAL: "access:portal",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ALL_PERMISSIONS = Object.values(PERMISSIONS) as Permission[];

/** Content-management permissions, granted to Marketing staff. */
const CMS_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_CMS,
  PERMISSIONS.MANAGE_PAGES,
  PERMISSIONS.MANAGE_SEO,
  PERMISSIONS.MANAGE_SETTINGS,
  // Content teams manage the shared media library.
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_UPLOAD,
  PERMISSIONS.MEDIA_EDIT,
  PERMISSIONS.MEDIA_DELETE,
  // Knowledge Center (blog): full authoring + publishing control.
  PERMISSIONS.MANAGE_BLOG,
  PERMISSIONS.PUBLISH_BLOG,
  PERMISSIONS.DELETE_BLOG,
  PERMISSIONS.MANAGE_CATEGORIES,
  PERMISSIONS.MANAGE_TAGS,
  PERMISSIONS.MANAGE_NEWSLETTER,
  // Marketing owns funnel reporting.
  PERMISSIONS.VIEW_ANALYTICS,
  PERMISSIONS.EXPORT_ANALYTICS,
];

/**
 * Writers who draft and manage blog content but cannot publish or delete.
 * Grants the Content Editor role a real scope for the first time.
 */
const CONTENT_EDITOR_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_BLOG,
  PERMISSIONS.MANAGE_CATEGORIES,
  PERMISSIONS.MANAGE_TAGS,
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_UPLOAD,
];

/**
 * Role → granted permissions. SUPER_ADMIN has everything; Marketing manages all
 * content (pages, settings, SEO, media, and the full blog). Content Editors
 * draft blog content but cannot publish or delete. Route/feature gates check a
 * permission rather than a role so grants stay centralized here.
 */
/** Project managers run delivery: full project/client/task control + media. */
const PM_MANAGER_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_PROJECTS,
  PERMISSIONS.MANAGE_CLIENTS,
  PERMISSIONS.MANAGE_TASKS,
  PERMISSIONS.VIEW_PROJECTS,
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_UPLOAD,
  // Delivery reporting, but not the cross-company data export.
  PERMISSIONS.VIEW_ANALYTICS,
];

/** Delivery team members work tasks on projects they belong to. */
const PM_MEMBER_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_TASKS,
  PERMISSIONS.VIEW_PROJECTS,
  PERMISSIONS.MEDIA_VIEW,
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.SUPER_ADMIN]: ALL_PERMISSIONS,
  [ROLES.MARKETING]: CMS_PERMISSIONS,
  [ROLES.HR]: [
    PERMISSIONS.ACCESS_DASHBOARD,
    PERMISSIONS.MANAGE_CAREERS,
    PERMISSIONS.MEDIA_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
  ],
  [ROLES.CONTENT_EDITOR]: CONTENT_EDITOR_PERMISSIONS,
  [ROLES.PROJECT_MANAGER]: PM_MANAGER_PERMISSIONS,
  [ROLES.TEAM_LEAD]: [...PM_MEMBER_PERMISSIONS, PERMISSIONS.MEDIA_UPLOAD],
  [ROLES.DEVELOPER]: PM_MEMBER_PERMISSIONS,
  [ROLES.QA]: PM_MEMBER_PERMISSIONS,
  [ROLES.DESIGNER]: [...PM_MEMBER_PERMISSIONS, PERMISSIONS.MEDIA_UPLOAD],
  [ROLES.BUSINESS_ANALYST]: PM_MEMBER_PERMISSIONS,
  // Clients only reach the portal — never the admin dashboard.
  [ROLES.CLIENT]: [PERMISSIONS.CLIENT_PORTAL],
};

function isRole(value: string): value is Role {
  return value in ROLE_PERMISSIONS;
}

export function hasPermission(role: string, permission: Permission): boolean {
  if (!isRole(role)) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function getRolePermissions(role: string): Permission[] {
  return isRole(role) ? ROLE_PERMISSIONS[role] : [];
}

/** Human-readable role labels for the admin UI. */
export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.MARKETING]: "Marketing",
  [ROLES.HR]: "HR",
  [ROLES.CONTENT_EDITOR]: "Content Editor",
  [ROLES.PROJECT_MANAGER]: "Project Manager",
  [ROLES.TEAM_LEAD]: "Team Lead",
  [ROLES.DEVELOPER]: "Developer",
  [ROLES.QA]: "QA Engineer",
  [ROLES.DESIGNER]: "Designer",
  [ROLES.BUSINESS_ANALYST]: "Business Analyst",
  [ROLES.CLIENT]: "Client",
};

export function roleLabel(role: string): string {
  return isRole(role) ? ROLE_LABELS[role] : role;
}
