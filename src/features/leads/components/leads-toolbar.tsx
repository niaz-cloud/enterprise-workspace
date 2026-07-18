"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LEAD_STATUS_ORDER,
  LEAD_STATUS_LABELS,
  LEAD_COUNTRY_OPTIONS,
  LEAD_INDUSTRY_OPTIONS,
  LEAD_BUDGET_OPTIONS,
} from "@/features/leads/lib/constants";
import type { AssignableUser } from "@/features/leads/types";

const ALL = "__all__";

const FILTER_KEYS = [
  "search",
  "status",
  "industry",
  "country",
  "budget",
  "assignedUserId",
  "dateFrom",
  "dateTo",
  "archived",
] as const;

export function LeadsToolbar({ users }: { users: AssignableUser[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const get = (key: string) => searchParams.get(key) ?? "";

  const updateParams = useCallback(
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

  // Debounced search. Local state is synced to the URL param during render
  // (not in an effect); the effect only handles the debounced push.
  const [search, setSearch] = useState(get("search"));
  const [committedSearch, setCommittedSearch] = useState(get("search"));
  const urlSearch = searchParams.get("search") ?? "";
  if (urlSearch !== committedSearch) {
    setCommittedSearch(urlSearch);
    setSearch(urlSearch);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      const current = searchParams.get("search") ?? "";
      if (current !== search) updateParams({ search: search || null });
    }, 400);
    return () => clearTimeout(t);
  }, [search, searchParams, updateParams]);

  const hasFilters = FILTER_KEYS.some((k) => searchParams.get(k));

  const selectClass = "h-9 w-full sm:w-auto sm:min-w-40";

  function renderSelect(
    param: string,
    allLabel: string,
    options: { value: string; label: string }[]
  ) {
    return (
      <Select
        value={get(param) || ALL}
        onValueChange={(v) => updateParams({ [param]: v === ALL ? null : v })}
      >
        <SelectTrigger className={selectClass}>
          <SelectValue>
            {(v: string | null) =>
              !v || v === ALL
                ? allLabel
                : (options.find((o) => o.value === v)?.label ?? v)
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
          placeholder="Search by name, company, or email…"
          className="h-10 pl-10"
          aria-label="Search leads"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {renderSelect(
          "status",
          "All statuses",
          LEAD_STATUS_ORDER.map((s) => ({ value: s, label: LEAD_STATUS_LABELS[s] }))
        )}
        {renderSelect(
          "industry",
          "All industries",
          LEAD_INDUSTRY_OPTIONS.map((v) => ({ value: v, label: v }))
        )}
        {renderSelect(
          "country",
          "All countries",
          LEAD_COUNTRY_OPTIONS.map((v) => ({ value: v, label: v }))
        )}
        {renderSelect(
          "budget",
          "Any budget",
          LEAD_BUDGET_OPTIONS.map((v) => ({ value: v, label: v }))
        )}
        {renderSelect("assignedUserId", "Anyone", [
          { value: "unassigned", label: "Unassigned" },
          ...users.map((u) => ({ value: u.id, label: u.name })),
        ])}
        {renderSelect("archived", "Active", [{ value: "true", label: "Archived" }])}
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label htmlFor="dateFrom" className="text-xs text-muted-foreground">
            From
          </Label>
          <Input
            id="dateFrom"
            type="date"
            value={get("dateFrom")}
            onChange={(e) => updateParams({ dateFrom: e.target.value || null })}
            className="h-9 w-40"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="dateTo" className="text-xs text-muted-foreground">
            To
          </Label>
          <Input
            id="dateTo"
            type="date"
            value={get("dateTo")}
            onChange={(e) => updateParams({ dateTo: e.target.value || null })}
            className="h-9 w-40"
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(pathname)}
            className="h-9"
          >
            <X className="size-3.5" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
