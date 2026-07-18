import Link from "next/link";
import { ArrowUpDown, ArrowUp, ArrowDown, Pencil } from "lucide-react";

import { cn } from "@/lib/utils";
import { JobStatusBadge } from "@/features/careers/components/job-status-badge";
import { formatDate } from "@/features/careers/lib/format";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  labelEnum,
} from "@/features/careers/lib/constants";
import type { JobListItem } from "@/features/careers/types";

type Params = Record<string, string | undefined>;

function buildSortHref(params: Params, field: string): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== "page") p.set(k, v);
  }
  const nextOrder = params.sort === field && params.order === "asc" ? "desc" : "asc";
  p.set("sort", field);
  p.set("order", nextOrder);
  return `/admin/jobs?${p.toString()}`;
}

function SortHeader({
  label,
  field,
  params,
  className,
}: {
  label: string;
  field: string;
  params: Params;
  className?: string;
}) {
  const active = params.sort === field;
  const Icon = !active ? ArrowUpDown : params.order === "asc" ? ArrowUp : ArrowDown;
  return (
    <th className={cn("px-4 py-3 text-left font-medium", className)}>
      <Link
        href={buildSortHref(params, field)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-foreground",
          active ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
        <Icon className="size-3" />
      </Link>
    </th>
  );
}

export function JobsTable({
  items,
  params,
}: {
  items: JobListItem[];
  params: Params;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">No jobs match these filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide">
          <tr>
            <SortHeader label="Title" field="title" params={params} />
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
              Department
            </th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
              Type
            </th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
              Level
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Applicants</th>
            <SortHeader
              label="Created"
              field="createdAt"
              params={params}
              className="hidden sm:table-cell"
            />
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((job) => (
            <tr key={job.id} className="transition-colors hover:bg-muted/30">
              <td className="px-4 py-3">
                <Link
                  href={`/admin/jobs/${job.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {job.title}
                </Link>
                <span className="block text-xs text-muted-foreground">{job.location}</span>
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {job.department?.name ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                {labelEnum(EMPLOYMENT_TYPE_LABELS, job.employmentType)}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                {labelEnum(EXPERIENCE_LEVEL_LABELS, job.experienceLevel)}
              </td>
              <td className="px-4 py-3">
                <JobStatusBadge job={job} />
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/admin/applications?jobId=${job.id}`}
                  className="text-foreground/80 hover:text-primary"
                >
                  {job._count.applications}
                </Link>
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                {formatDate(job.createdAt)}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/jobs/${job.id}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  <Pencil className="size-3.5" />
                  Manage
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
