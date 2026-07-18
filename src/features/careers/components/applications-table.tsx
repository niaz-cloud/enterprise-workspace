import Link from "next/link";
import { ArrowUpDown, ArrowUp, ArrowDown, Eye, FileText } from "lucide-react";

import { cn } from "@/lib/utils";
import { ApplicationStatusBadge } from "@/features/careers/components/application-status-badge";
import { formatDate } from "@/features/careers/lib/format";
import type { ApplicationListItem } from "@/features/careers/types";

type Params = Record<string, string | undefined>;

function buildSortHref(params: Params, field: string): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== "page") p.set(k, v);
  }
  const nextOrder = params.sort === field && params.order === "asc" ? "desc" : "asc";
  p.set("sort", field);
  p.set("order", nextOrder);
  return `/admin/applications?${p.toString()}`;
}

function SortHeader({ label, field, params, className }: { label: string; field: string; params: Params; className?: string }) {
  const active = params.sort === field;
  const Icon = !active ? ArrowUpDown : params.order === "asc" ? ArrowUp : ArrowDown;
  return (
    <th className={cn("px-4 py-3 text-left font-medium", className)}>
      <Link
        href={buildSortHref(params, field)}
        className={cn("inline-flex items-center gap-1 hover:text-foreground", active ? "text-foreground" : "text-muted-foreground")}
      >
        {label}
        <Icon className="size-3" />
      </Link>
    </th>
  );
}

export function ApplicationsTable({
  items,
  params,
}: {
  items: ApplicationListItem[];
  params: Params;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">No applications match these filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide">
          <tr>
            <SortHeader label="Applicant" field="lastName" params={params} />
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Position</th>
            <SortHeader label="Status" field="status" params={params} />
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Country</th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground xl:table-cell">Experience</th>
            <SortHeader label="Applied" field="createdAt" params={params} className="hidden sm:table-cell" />
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Resume</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((app) => (
            <tr key={app.id} className="transition-colors hover:bg-muted/30">
              <td className="px-4 py-3">
                <Link href={`/admin/applications/${app.id}`} className="font-medium text-foreground hover:text-primary">
                  {app.firstName} {app.lastName}
                </Link>
                <span className="block text-xs text-muted-foreground">{app.email}</span>
              </td>
              <td className="px-4 py-3 text-foreground/80">{app.job.title}</td>
              <td className="px-4 py-3">
                <ApplicationStatusBadge status={app.status} archived={app.isArchived} />
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{app.country ?? "—"}</td>
              <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
                {app.yearsOfExperience ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                {formatDate(app.createdAt)}
              </td>
              <td className="hidden px-4 py-3 md:table-cell">
                {app.resumeUrl ? (
                  <a
                    href={`/api/applications/${app.id}/resume?download=1`}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <FileText className="size-3.5" />
                    Resume
                  </a>
                ) : (
                  <span className="text-muted-foreground/60">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/applications/${app.id}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  <Eye className="size-3.5" />
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
