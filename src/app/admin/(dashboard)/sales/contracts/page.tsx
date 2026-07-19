import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Input } from "@/components/ui/input";
import { DataPagination } from "@/components/admin/data-pagination";
import { contractService } from "@/features/sales/services/contract-service";
import { ContractsManager } from "@/features/sales/components/contracts-manager";
import { CONTRACT_STATUS_LABEL } from "@/features/sales/lib/constants";
import { formatMoney } from "@/features/sales/lib/format";
import type { ContractStatus } from "@/features/sales/types";
import { Search } from "lucide-react";

export const metadata: Metadata = { title: "Contracts", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}
const STATUSES: ContractStatus[] = ["DRAFT", "ACTIVE", "EXPIRED", "RENEWED", "TERMINATED"];

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_CONTRACTS);

  const sp = await searchParams;
  const search = firstValue(sp.search) ?? "";
  const statusParam = firstValue(sp.status) ?? "";
  const status = (STATUSES as string[]).includes(statusParam) ? (statusParam as ContractStatus) : undefined;
  const page = Number(firstValue(sp.page)) || 1;

  const [{ items, meta }, expiring] = await Promise.all([
    contractService.list({ page, search: search || undefined, status }),
    contractService.expiringSoon(30),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Contracts</h1>
        <p className="mt-1 text-sm text-muted-foreground">Agreements, renewals and signed documents.</p>
      </div>

      {expiring.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-sm font-medium text-amber-600 dark:text-amber-400">{expiring.length} contract{expiring.length === 1 ? "" : "s"} expiring within 30 days</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {expiring.map((c) => (
              <li key={c.id}>{c.number} · {c.title} — {c.value != null ? formatMoney(c.value, c.currency) : ""} (ends {c.endDate ? new Date(c.endDate).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—"})</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/sales/contracts" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={search} placeholder="Search contracts…" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-1">
          <Link href="/admin/sales/contracts" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!status ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>All</Link>
          {STATUSES.map((st) => (
            <Link key={st} href={`/admin/sales/contracts?status=${st}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${status === st ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>{CONTRACT_STATUS_LABEL[st]}</Link>
          ))}
        </div>
      </div>

      <ContractsManager items={items} canManage={canManage} />
      <DataPagination meta={meta} noun="contract" />
    </div>
  );
}
