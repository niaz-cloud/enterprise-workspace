"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STATUSES = ["ALL", "DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"] as const;

export function BlogToolbar({ current }: { current: { search?: string; status?: string } }) {
  const router = useRouter();
  const [search, setSearch] = useState(current.search ?? "");

  function apply(next: { search?: string; status?: string }) {
    const params = new URLSearchParams();
    const s = next.search ?? search;
    const st = next.status ?? current.status;
    if (s) params.set("search", s);
    if (st && st !== "ALL") params.set("status", st);
    router.push(`/admin/blog${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form
        className="relative min-w-56 flex-1"
        onSubmit={(e) => { e.preventDefault(); apply({ search }); }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles…" className="pl-9" aria-label="Search articles" />
      </form>
      <div className="flex flex-wrap gap-1.5">
        {STATUSES.map((st) => {
          const active = (current.status ?? "ALL") === st;
          return (
            <button
              key={st}
              onClick={() => apply({ status: st })}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {st.toLowerCase()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
