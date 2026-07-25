import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { leadService } from "@/features/leads/services/lead-service";
import { leadFilterSchema } from "@/features/leads/validation/lead-schemas";
import { LeadsToolbar } from "@/features/leads/components/leads-toolbar";
import { LeadsTable } from "@/features/leads/components/leads-table";
import { LeadsPagination } from "@/features/leads/components/leads-pagination";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_LEADS);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(
    Object.entries(sp).map(([k, v]) => [k, firstValue(v)])
  );

  const parsed = leadFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, users] = await Promise.all([
    leadService.list(filter),
    leadService.getAssignableUsers(),
  ]);

  const tableParams: Record<string, string | undefined> = {
    search: filter.search,
    status: filter.status,
    industry: filter.industry,
    country: filter.country,
    budget: filter.budget,
    assignedUserId: filter.assignedUserId,
    dateFrom: filter.dateFrom,
    dateTo: filter.dateTo,
    archived: filter.archived,
    sort: filter.sort,
    order: filter.order,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
          Leads
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every inquiry from the contact form, with full status and assignment
          tracking.
        </p>
      </div>

      <LeadsToolbar users={users} />
      <LeadsTable items={items} params={tableParams} />
      <LeadsPagination meta={meta} />
    </div>
  );
}
