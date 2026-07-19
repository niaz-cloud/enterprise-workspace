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
  // Phase 11 — Sales CRM
  SALES_DIRECTOR: "SALES_DIRECTOR",
  SALES_MANAGER: "SALES_MANAGER",
  BUSINESS_DEV_EXECUTIVE: "BUSINESS_DEV_EXECUTIVE",
  ACCOUNT_EXECUTIVE: "ACCOUNT_EXECUTIVE",
  ACCOUNT_MANAGER: "ACCOUNT_MANAGER",
  SALES_VIEWER: "SALES_VIEWER",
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
  // Phase 10 — Project Management
  MANAGE_PROJECTS: "manage:projects",
  MANAGE_CLIENTS: "manage:clients",
  VIEW_PROJECTS: "view:projects",
  MANAGE_TASKS: "manage:tasks",
  CLIENT_PORTAL: "access:portal",
  // Phase 11 — Sales CRM
  MANAGE_SALES: "manage:sales",
  VIEW_SALES: "view:sales",
  MANAGE_PROPOSALS: "manage:proposals",
  MANAGE_CONTRACTS: "manage:contracts",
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
];

/** Delivery team members work tasks on projects they belong to. */
const PM_MEMBER_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_TASKS,
  PERMISSIONS.VIEW_PROJECTS,
  PERMISSIONS.MEDIA_VIEW,
];

/** Sales leadership: full sales + proposals + contracts, plus onboarding rights. */
const SALES_LEAD_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_LEADS,
  PERMISSIONS.MANAGE_SALES,
  PERMISSIONS.VIEW_SALES,
  PERMISSIONS.MANAGE_PROPOSALS,
  PERMISSIONS.MANAGE_CONTRACTS,
  // Onboarding a won deal creates a client + project.
  PERMISSIONS.MANAGE_CLIENTS,
  PERMISSIONS.MANAGE_PROJECTS,
  PERMISSIONS.MEDIA_VIEW,
  PERMISSIONS.MEDIA_UPLOAD,
];

/** Reps: work the pipeline and build proposals. */
const SALES_REP_PERMISSIONS: Permission[] = [
  PERMISSIONS.ACCESS_DASHBOARD,
  PERMISSIONS.MANAGE_LEADS,
  PERMISSIONS.MANAGE_SALES,
  PERMISSIONS.VIEW_SALES,
  PERMISSIONS.MANAGE_PROPOSALS,
  PERMISSIONS.MEDIA_VIEW,
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.SUPER_ADMIN]: ALL_PERMISSIONS,
  [ROLES.MARKETING]: CMS_PERMISSIONS,
  [ROLES.HR]: [],
  [ROLES.CONTENT_EDITOR]: CONTENT_EDITOR_PERMISSIONS,
  [ROLES.PROJECT_MANAGER]: PM_MANAGER_PERMISSIONS,
  [ROLES.TEAM_LEAD]: [...PM_MEMBER_PERMISSIONS, PERMISSIONS.MEDIA_UPLOAD],
  [ROLES.DEVELOPER]: PM_MEMBER_PERMISSIONS,
  [ROLES.QA]: PM_MEMBER_PERMISSIONS,
  [ROLES.DESIGNER]: [...PM_MEMBER_PERMISSIONS, PERMISSIONS.MEDIA_UPLOAD],
  [ROLES.BUSINESS_ANALYST]: PM_MEMBER_PERMISSIONS,
  // Clients only reach the portal — never the admin dashboard.
  [ROLES.CLIENT]: [PERMISSIONS.CLIENT_PORTAL],
  // Sales roles
  [ROLES.SALES_DIRECTOR]: [...SALES_LEAD_PERMISSIONS, PERMISSIONS.MANAGE_USERS],
  [ROLES.SALES_MANAGER]: SALES_LEAD_PERMISSIONS,
  [ROLES.BUSINESS_DEV_EXECUTIVE]: SALES_REP_PERMISSIONS,
  [ROLES.ACCOUNT_EXECUTIVE]: SALES_REP_PERMISSIONS,
  [ROLES.ACCOUNT_MANAGER]: [
    PERMISSIONS.ACCESS_DASHBOARD,
    PERMISSIONS.MANAGE_SALES,
    PERMISSIONS.VIEW_SALES,
    PERMISSIONS.MANAGE_CONTRACTS,
    PERMISSIONS.MANAGE_CLIENTS,
  ],
  [ROLES.SALES_VIEWER]: [PERMISSIONS.ACCESS_DASHBOARD, PERMISSIONS.VIEW_SALES],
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
  [ROLES.SALES_DIRECTOR]: "Sales Director",
  [ROLES.SALES_MANAGER]: "Sales Manager",
  [ROLES.BUSINESS_DEV_EXECUTIVE]: "Business Development Executive",
  [ROLES.ACCOUNT_EXECUTIVE]: "Account Executive",
  [ROLES.ACCOUNT_MANAGER]: "Account Manager",
  [ROLES.SALES_VIEWER]: "Sales Viewer",
};

export function roleLabel(role: string): string {
  return isRole(role) ? ROLE_LABELS[role] : role;
}
