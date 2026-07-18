"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

const TABS = [
  { label: "Executive", href: "/admin/analytics" },
  { label: "CRM", href: "/admin/analytics/crm" },
  { label: "Recruitment", href: "/admin/analytics/ats" },
  { label: "Knowledge Center", href: "/admin/analytics/blog" },
  { label: "CMS", href: "/admin/analytics/cms" },
  { label: "Media", href: "/admin/analytics/media" },
  { label: "Users", href: "/admin/analytics/users" },
  { label: "Notifications", href: "/admin/analytics/notifications" },
  { label: "Activity", href: "/admin/analytics/activity" },
];

export function AnalyticsTabs() {
  const pathname = usePathname();
  const qs = useSearchParams().toString();

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-border">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={qs ? `${tab.href}?${qs}` : tab.href}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
