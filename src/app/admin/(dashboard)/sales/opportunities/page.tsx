import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataPagination } from "@/components/admin/data-pagination";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { opportunityFilterSchema } from "@/features/sales/validation/schemas";
import { OpportunitiesTable } from "@/features/sales/components/opportunities-table";
import { PIPELINE_STAGES } from "@/features/sales/lib/constants";

export const metadata: Metadata = { title: "Opportunities", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_SALES);

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = opportunityFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};
  const activeStage = filter.stage ?? "";

  const { items, meta } = await opportunityService.list(filter);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Opportunities</h1>
          <p className="mt-1 text-sm text-muted-foreground">Every deal in the pipeline.</p>
        </div>
        {canManage && (
          <Button render={<Link href="/admin/sales/opportunities/new" />} nativeButton={false}>
            <Plus className="size-4" />
            New deal
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/sales/opportunities" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={filter.search ?? ""} placeholder="Search deals…" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-1">
          <Link href="/admin/sales/opportunities" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!activeStage ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>All</Link>
          {PIPELINE_STAGES.map((s) => (
            <Link key={s.stage} href={`/admin/sales/opportunities?stage=${s.stage}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${activeStage === s.stage ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>{s.label}</Link>
          ))}
        </div>
      </div>

      <OpportunitiesTable items={items} canManage={canManage} />
      <DataPagination meta={meta} noun="deal" />
    </div>
  );
}
