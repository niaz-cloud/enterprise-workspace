import {
  LayoutDashboard,
  Users,
  Briefcase,
  ClipboardList,
  FileText,
  Image as ImageIcon,
  Newspaper,
  Bell,
  Activity,
  FolderKanban,
  Building2,
  Settings,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { PERMISSIONS, type Permission } from "@/lib/permissions";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission: Permission;
  /** Placeholder items for modules delivered in later phases. */
  comingSoon?: boolean;
};

export const adminNav: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, permission: PERMISSIONS.ACCESS_DASHBOARD },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban, permission: PERMISSIONS.VIEW_PROJECTS },
  { label: "Clients", href: "/admin/clients", icon: Building2, permission: PERMISSIONS.MANAGE_CLIENTS },
  { label: "Leads", href: "/admin/leads", icon: Users, permission: PERMISSIONS.MANAGE_LEADS },
  { label: "Jobs", href: "/admin/jobs", icon: Briefcase, permission: PERMISSIONS.MANAGE_CAREERS },
  { label: "Applications", href: "/admin/applications", icon: ClipboardList, permission: PERMISSIONS.MANAGE_CAREERS },
  { label: "Pages", href: "/admin/cms/pages", icon: FileText, permission: PERMISSIONS.MANAGE_PAGES },
  { label: "Media", href: "/admin/media", icon: ImageIcon, permission: PERMISSIONS.MEDIA_VIEW },
  { label: "Blog", href: "/admin/blog", icon: Newspaper, permission: PERMISSIONS.MANAGE_BLOG },
  { label: "Newsletter", href: "/admin/newsletter", icon: Mail, permission: PERMISSIONS.MANAGE_NEWSLETTER },
  { label: "Notifications", href: "/admin/notifications", icon: Bell, permission: PERMISSIONS.ACCESS_DASHBOARD },
  { label: "Activity", href: "/admin/activity", icon: Activity, permission: PERMISSIONS.ACCESS_DASHBOARD },
  { label: "Settings", href: "/admin/settings", icon: Settings, permission: PERMISSIONS.MANAGE_SETTINGS },
];
