"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";

import { CaseStudyCard } from "@/components/sections/case-study-card";
import { caseStudies, type EngagementModel } from "@/lib/case-studies-data";
import { cn } from "@/lib/utils";

const ALL = "All" as const;

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function FilterRow({
  label,
  options,
  active,
  onSelect,
}: {
  label: string;
  options: string[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:w-28">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {[ALL, ...options].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              active === option
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground/70 hover:border-primary/30 hover:text-primary"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CaseStudiesExplorer() {
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState<string>(ALL);
  const [technology, setTechnology] = useState<string>(ALL);
  const [country, setCountry] = useState<string>(ALL);
  const [engagement, setEngagement] = useState<string>(ALL);

  const industries = useMemo(() => unique(caseStudies.map((c) => c.industry)), []);
  const countries = useMemo(() => unique(caseStudies.map((c) => c.country)), []);
  const technologies = useMemo(
    () => unique(caseStudies.flatMap((c) => c.techStack.map((t) => t.label))),
    []
  );
  const engagementModels: EngagementModel[] = [
    "Dedicated Team",
    "Fixed Cost",
    "Time & Material",
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return caseStudies.filter((c) => {
      if (industry !== ALL && c.industry !== industry) return false;
      if (country !== ALL && c.country !== country) return false;
      if (engagement !== ALL && c.engagementModel !== engagement) return false;
      if (technology !== ALL && !c.techStack.some((t) => t.label === technology))
        return false;
      if (
        query &&
        !`${c.name} ${c.summary} ${c.industry}`.toLowerCase().includes(query)
      )
        return false;
      return true;
    });
  }, [search, industry, country, engagement, technology]);

  return (
    <section id="case-studies-grid" className="scroll-mt-20 bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case studies by name, industry, or outcome…"
              className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/25"
            />
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <SlidersHorizontal className="size-3.5" />
            Filters
          </div>
          <div className="mt-3 space-y-3">
            <FilterRow
              label="Industry"
              options={industries}
              active={industry}
              onSelect={setIndustry}
            />
            <FilterRow
              label="Country"
              options={countries}
              active={country}
              onSelect={setCountry}
            />
            <FilterRow
              label="Engagement"
              options={engagementModels}
              active={engagement}
              onSelect={setEngagement}
            />
            <FilterRow
              label="Technology"
              options={technologies}
              active={technology}
              onSelect={setTechnology}
            />
          </div>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          Showing {filtered.length} of {caseStudies.length} featured case studies
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((caseStudy) => (
              <motion.div
                key={caseStudy.slug}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
              >
                <CaseStudyCard caseStudy={caseStudy} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
            No case studies match those filters yet — try clearing one.
          </div>
        )}
      </div>
    </section>
  );
}
