"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const TABS = [
  { label: "Dashboard", href: "/admin/sales" },
  { label: "Pipeline", href: "/admin/sales/pipeline" },
  { label: "Opportunities", href: "/admin/sales/opportunities" },
  { label: "Proposals", href: "/admin/sales/proposals" },
  { label: "Contracts", href: "/admin/sales/contracts" },
  { label: "Activities", href: "/admin/sales/activities" },
  { label: "Analytics", href: "/admin/sales/analytics" },
];

export function SalesNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-border pb-px">
      {TABS.map((t) => {
        const active = t.href === "/admin/sales" ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
