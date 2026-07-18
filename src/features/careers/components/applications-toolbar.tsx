"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  APPLICATION_STATUS_ORDER,
  APPLICATION_STATUS_LABELS,
} from "@/features/careers/lib/constants";

const ALL = "__all__";
const FILTER_KEYS = ["search", "status", "jobId", "archived"] as const;

export function ApplicationsToolbar({ jobs }: { jobs: { id: string; title: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const get = (k: string) => searchParams.get(k) ?? "";

  const update = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") params.delete(k);
        else params.set(k, v);
      }
      if (!("page" in updates)) params.delete("page");
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [router, pathname, searchParams]
  );

  const [search, setSearch] = useState(get("search"));
  const [committed, setCommitted] = useState(get("search"));
  const urlSearch = searchParams.get("search") ?? "";
  if (urlSearch !== committed) {
    setCommitted(urlSearch);
    setSearch(urlSearch);
  }
  useEffect(() => {
    const t = setTimeout(() => {
      if ((searchParams.get("search") ?? "") !== search) update({ search: search || null });
    }, 400);
    return () => clearTimeout(t);
  }, [search, searchParams, update]);

  const hasFilters = FILTER_KEYS.some((k) => searchParams.get(k));

  function renderSelect(
    param: string,
    allLabel: string,
    options: { value: string; label: string }[]
  ) {
    return (
      <Select
        value={get(param) || ALL}
        onValueChange={(v) => update({ [param]: v === ALL ? null : v })}
      >
        <SelectTrigger className="h-9 w-full sm:w-auto sm:min-w-44">
          <SelectValue>
            {(v: string | null) =>
              !v || v === ALL ? allLabel : (options.find((o) => o.value === v)?.label ?? v)
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          aria-label="Search applications"
          className="h-10 pl-10"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {renderSelect(
          "status",
          "All statuses",
          APPLICATION_STATUS_ORDER.map((s) => ({ value: s, label: APPLICATION_STATUS_LABELS[s] }))
        )}
        {renderSelect(
          "jobId",
          "All positions",
          jobs.map((j) => ({ value: j.id, label: j.title }))
        )}
        {renderSelect("archived", "Active", [{ value: "true", label: "Archived" }])}
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => router.push(pathname)} className="h-9">
            <X className="size-3.5" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
