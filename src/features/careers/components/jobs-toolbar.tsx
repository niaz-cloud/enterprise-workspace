"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_ORDER,
  EXPERIENCE_LEVEL_LABELS,
  EXPERIENCE_LEVEL_ORDER,
  WORK_MODE_LABELS,
  WORK_MODE_ORDER,
  labelEnum,
} from "@/features/careers/lib/constants";

const ALL = "__all__";
const VIEWS = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" },
];

export function JobsToolbar({ departments }: { departments: { name: string }[] }) {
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

  const currentView = get("view");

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
        <SelectTrigger className="h-9 w-full sm:w-auto sm:min-w-40">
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
      <div className="flex flex-wrap gap-1.5">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            type="button"
            onClick={() => update({ view: v.value || null })}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              currentView === v.value
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search jobs by title or location…"
          aria-label="Search jobs"
          className="h-10 pl-10"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {renderSelect(
          "department",
          "All departments",
          departments.map((d) => ({ value: d.name, label: d.name }))
        )}
        {renderSelect(
          "employmentType",
          "All types",
          EMPLOYMENT_TYPE_ORDER.map((v) => ({ value: v, label: labelEnum(EMPLOYMENT_TYPE_LABELS, v) }))
        )}
        {renderSelect(
          "experienceLevel",
          "All levels",
          EXPERIENCE_LEVEL_ORDER.map((v) => ({ value: v, label: labelEnum(EXPERIENCE_LEVEL_LABELS, v) }))
        )}
        {renderSelect(
          "workMode",
          "Any mode",
          WORK_MODE_ORDER.map((v) => ({ value: v, label: labelEnum(WORK_MODE_LABELS, v) }))
        )}
      </div>
    </div>
  );
}
