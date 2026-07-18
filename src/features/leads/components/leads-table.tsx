import Link from "next/link";
import { ArrowUpDown, ArrowUp, ArrowDown, Eye } from "lucide-react";

import { cn } from "@/lib/utils";
import { LeadStatusBadge } from "@/features/leads/components/lead-status-badge";
import { formatDate } from "@/features/leads/lib/format";
import type { LeadListItem } from "@/features/leads/types";

type Params = Record<string, string | undefined>;

function buildSortHref(params: Params, field: string): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== "page") p.set(k, v);
  }
  const nextOrder = params.sort === field && params.order === "asc" ? "desc" : "asc";
  p.set("sort", field);
  p.set("order", nextOrder);
  return `/admin/leads?${p.toString()}`;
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

export function LeadsTable({
  items,
  params,
}: {
  items: LeadListItem[];
  params: Params;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted-foreground">No leads match these filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
            <SortHeader label="Company" field="companyName" params={params} />
            <SortHeader label="Contact" field="fullName" params={params} />
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
              Email
            </th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
              Country
            </th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
              Industry
            </th>
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground xl:table-cell">
              Budget
            </th>
            <SortHeader
              label="Submitted"
              field="createdAt"
              params={params}
              className="hidden sm:table-cell"
            />
            <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
              Assigned To
            </th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((lead) => (
            <tr key={lead.id} className="transition-colors hover:bg-muted/30">
              <td className="px-4 py-3">
                <LeadStatusBadge status={lead.status} archived={lead.isArchived} />
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/admin/leads/${lead.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {lead.companyName}
                </Link>
              </td>
              <td className="px-4 py-3 text-foreground/80">{lead.fullName}</td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {lead.email}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                {lead.country ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                {lead.industry ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
                {lead.estimatedBudget ?? "—"}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                {formatDate(lead.createdAt)}
              </td>
              <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                {lead.assignedUser?.name ?? (
                  <span className="text-muted-foreground/60">Unassigned</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/leads/${lead.id}`}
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
