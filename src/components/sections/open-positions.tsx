"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Search } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { JobCard } from "@/components/sections/job-card";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  WORK_MODE_LABELS,
  labelEnum,
} from "@/features/careers/lib/constants";
import type { PublicJobSummary } from "@/features/careers/types";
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
  if (options.length === 0) return null;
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

export function OpenPositions({ jobs }: { jobs: PublicJobSummary[] }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string>(ALL);
  const [workMode, setWorkMode] = useState<string>(ALL);
  const [experience, setExperience] = useState<string>(ALL);
  const [employment, setEmployment] = useState<string>(ALL);

  const departments = useMemo(
    () => unique(jobs.map((j) => j.department).filter(Boolean) as string[]),
    [jobs]
  );
  const workModes = useMemo(
    () => unique(jobs.map((j) => labelEnum(WORK_MODE_LABELS, j.workMode))),
    [jobs]
  );
  const experiences = useMemo(
    () => unique(jobs.map((j) => labelEnum(EXPERIENCE_LEVEL_LABELS, j.experienceLevel))),
    [jobs]
  );
  const employments = useMemo(
    () => unique(jobs.map((j) => labelEnum(EMPLOYMENT_TYPE_LABELS, j.employmentType))),
    [jobs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (department !== ALL && j.department !== department) return false;
      if (workMode !== ALL && labelEnum(WORK_MODE_LABELS, j.workMode) !== workMode) return false;
      if (
        experience !== ALL &&
        labelEnum(EXPERIENCE_LEVEL_LABELS, j.experienceLevel) !== experience
      )
        return false;
      if (
        employment !== ALL &&
        labelEnum(EMPLOYMENT_TYPE_LABELS, j.employmentType) !== employment
      )
        return false;
      if (
        q &&
        !`${j.title} ${j.description} ${j.department ?? ""} ${j.technologyStack.join(" ")}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    });
  }, [jobs, search, department, workMode, experience, employment]);

  return (
    <section id="open-positions" className="scroll-mt-20 border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Current Open Positions" title="Find where you'd fit" />

        <div className="mx-auto mt-12 max-w-3xl rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles by title, team, or technology…"
              aria-label="Search open positions"
              className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
            />
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <SlidersHorizontal className="size-3.5" />
            Filters
          </div>
          <div className="mt-3 space-y-3">
            <FilterRow label="Department" options={departments} active={department} onSelect={setDepartment} />
            <FilterRow label="Work mode" options={workModes} active={workMode} onSelect={setWorkMode} />
            <FilterRow label="Experience" options={experiences} active={experience} onSelect={setExperience} />
            <FilterRow label="Employment" options={employments} active={employment} onSelect={setEmployment} />
          </div>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          Showing {filtered.length} of {jobs.length} open{" "}
          {jobs.length === 1 ? "position" : "positions"}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((job) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
              >
                <JobCard job={job} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
            {jobs.length === 0
              ? "No open positions right now — check back soon."
              : "No positions match those filters right now."}
          </div>
        )}
      </div>
    </section>
  );
}
