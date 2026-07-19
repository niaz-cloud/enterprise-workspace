import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataPagination } from "@/components/admin/data-pagination";
import { proposalService } from "@/features/sales/services/proposal-service";
import { ProposalsTable } from "@/features/sales/components/proposals-table";
import { PROPOSAL_STATUS_LABEL } from "@/features/sales/lib/constants";
import type { ProposalStatus } from "@/features/sales/types";

export const metadata: Metadata = { title: "Proposals", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}
const STATUSES: ProposalStatus[] = ["DRAFT", "SENT", "ACCEPTED", "REJECTED"];

export default async function ProposalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_PROPOSALS);

  const sp = await searchParams;
  const search = firstValue(sp.search) ?? "";
  const statusParam = firstValue(sp.status) ?? "";
  const status = (STATUSES as string[]).includes(statusParam) ? (statusParam as ProposalStatus) : undefined;
  const page = Number(firstValue(sp.page)) || 1;

  const { items, meta } = await proposalService.list({ page, search: search || undefined, status });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Proposals</h1>
          <p className="mt-1 text-sm text-muted-foreground">Draft, send and track client proposals.</p>
        </div>
        {canManage && (
          <Button render={<Link href="/admin/sales/proposals/new" />} nativeButton={false}>
            <Plus className="size-4" />
            New proposal
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/sales/proposals" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={search} placeholder="Search proposals…" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-1">
          <Link href="/admin/sales/proposals" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!status ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>All</Link>
          {STATUSES.map((st) => (
            <Link key={st} href={`/admin/sales/proposals?status=${st}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${status === st ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>{PROPOSAL_STATUS_LABEL[st]}</Link>
          ))}
        </div>
      </div>

      <ProposalsTable items={items} />
      <DataPagination meta={meta} noun="proposal" />
    </div>
  );
}
