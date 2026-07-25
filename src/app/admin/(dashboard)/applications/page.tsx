import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { DataPagination } from "@/components/admin/data-pagination";
import { applicationService } from "@/features/careers/services/application-service";
import { applicationFilterSchema } from "@/features/careers/validation/application-schemas";
import { ApplicationsToolbar } from "@/features/careers/components/applications-toolbar";
import { ApplicationsTable } from "@/features/careers/components/applications-table";

export const metadata: Metadata = {
  title: "Applications",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = applicationFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, jobs] = await Promise.all([
    applicationService.list(filter),
    applicationService.jobFilterOptions(),
  ]);

  const tableParams: Record<string, string | undefined> = {
    search: filter.search,
    status: filter.status,
    jobId: filter.jobId,
    country: filter.country,
    archived: filter.archived,
    sort: filter.sort,
    order: filter.order,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
          Applications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every candidate that applied, with full pipeline status and history.
        </p>
      </div>

      <ApplicationsToolbar jobs={jobs} />
      <ApplicationsTable items={items} params={tableParams} />
      <DataPagination meta={meta} noun="application" />
    </div>
  );
}
