import Link from "next/link";
import { Briefcase, MapPin, BarChart3, Clock, Building, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  WORK_MODE_LABELS,
  labelEnum,
} from "@/features/careers/lib/constants";
import type { PublicJobSummary } from "@/features/careers/types";

export function JobCard({ job }: { job: PublicJobSummary }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
        {job.department && (
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3.5" />
            {job.department}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1">
          <Building className="size-3.5" />
          {labelEnum(WORK_MODE_LABELS, job.workMode)}
        </span>
        <span className="inline-flex items-center gap-1">
          <BarChart3 className="size-3.5" />
          {labelEnum(EXPERIENCE_LEVEL_LABELS, job.experienceLevel)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" />
          {labelEnum(EMPLOYMENT_TYPE_LABELS, job.employmentType)}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-foreground">{job.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {job.description}
      </p>

      {job.technologyStack.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.technologyStack.slice(0, 6).map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-[0.7rem] font-medium text-foreground/75"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      <Button
        render={<Link href={`/careers/${job.slug}`} />}
        nativeButton={false}
        className="group mt-6 w-full sm:w-fit"
      >
        View &amp; Apply
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Button>
    </div>
  );
}
