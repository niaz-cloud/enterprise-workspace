"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { NOTIFICATION_MODULES, MODULE_LABEL } from "@/features/notifications/lib/constants";

const STATUSES = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "archived", label: "Archived" },
] as const;

export function NotificationFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const status = sp.get("status") ?? "all";
  const activeModule = sp.get("module") ?? "";
  const search = sp.get("search") ?? "";

  function update(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(sp.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-lg border border-border p-0.5">
        {STATUSES.map((s) => (
          <button
            key={s.key}
            onClick={() => update({ status: s.key === "all" ? undefined : s.key })}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              status === s.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <select
        value={activeModule}
        onChange={(e) => update({ module: e.target.value || undefined })}
        className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        aria-label="Filter by module"
      >
        <option value="">All modules</option>
        {NOTIFICATION_MODULES.map((m) => (
          <option key={m} value={m}>
            {MODULE_LABEL[m]}
          </option>
        ))}
      </select>

      <form
        className="relative min-w-48 flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("search");
          update({ search: typeof value === "string" && value.trim() ? value.trim() : undefined });
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input name="search" defaultValue={search} placeholder="Search notifications…" className="pl-9" aria-label="Search notifications" />
      </form>
    </div>
  );
}
