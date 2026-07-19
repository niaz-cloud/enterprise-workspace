import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { PipelineBoard } from "@/features/sales/components/pipeline-board";
import { OwnerFilter } from "@/features/sales/components/owner-filter";

export const metadata: Metadata = { title: "Sales Pipeline", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function PipelinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_SALES);

  const sp = await searchParams;
  const search = firstValue(sp.search) ?? "";
  const ownerId = firstValue(sp.ownerId) ?? "";

  const [cards, owners] = await Promise.all([
    opportunityService.board({ search: search || undefined, ownerId: ownerId || undefined }),
    opportunityService.listOwners(),
  ]);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Pipeline</h1>
          <p className="mt-1 text-sm text-muted-foreground">Drag deals across stages to advance them.</p>
        </div>
        {canManage && (
          <Button render={<Link href="/admin/sales/opportunities/new" />} nativeButton={false}>
            <Plus className="size-4" />
            New deal
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/sales/pipeline" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={search} placeholder="Search deals…" className="pl-9" />
          {ownerId && <input type="hidden" name="ownerId" value={ownerId} />}
        </form>
        <OwnerFilter owners={owners} />
      </div>

      <PipelineBoard cards={cards} canManage={canManage} />
    </div>
  );
}
