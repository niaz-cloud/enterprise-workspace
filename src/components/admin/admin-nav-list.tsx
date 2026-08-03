"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNav } from "@/lib/admin-nav";
import { cn } from "@/lib/utils";
import { hasPermission } from "@/lib/permissions";

export function AdminNavList({ role, onNavigate }: { role: string; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 px-3">
      {adminNav.filter((item) => hasPermission(role, item.permission)).map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

        if (item.comingSoon) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              title="Available in a later phase"
              className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground/60"
            >
              <item.icon className="size-4.5 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{item.label}</span>
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                Soon
              </span>
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="size-4.5 shrink-0" strokeWidth={1.75} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
