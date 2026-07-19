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
  BarChart3,
  FolderKanban,
  Building2,
  Settings,
  Handshake,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Placeholder items for modules delivered in later phases. */
  comingSoon?: boolean;
};

export const adminNav: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Sales", href: "/admin/sales", icon: Handshake },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Clients", href: "/admin/clients", icon: Building2 },
  { label: "Leads", href: "/admin/leads", icon: Users },
  { label: "Jobs", href: "/admin/jobs", icon: Briefcase },
  { label: "Applications", href: "/admin/applications", icon: ClipboardList },
  { label: "Pages", href: "/admin/cms/pages", icon: FileText },
  { label: "Media", href: "/admin/media", icon: ImageIcon },
  { label: "Blog", href: "/admin/blog", icon: Newspaper },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Activity", href: "/admin/activity", icon: Activity },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];
