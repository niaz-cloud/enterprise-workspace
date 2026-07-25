import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Search } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataPagination } from "@/components/admin/data-pagination";
import { clientService } from "@/features/projects/services/client-service";
import { clientFilterSchema } from "@/features/projects/validation/schemas";
import { ClientsTable } from "@/features/projects/components/clients-table";
import { CLIENT_STATUS_LABEL } from "@/features/projects/lib/constants";

export const metadata: Metadata = { title: "Clients", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

const STATUSES = ["PROSPECT", "ACTIVE", "INACTIVE", "ARCHIVED"] as const;

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CLIENTS);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = clientFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};
  const { items, meta } = await clientService.list(filter);
  const activeStatus = filter.status ?? "";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">Clients</h1>
          <p className="mt-1 text-sm text-muted-foreground">Companies you deliver software projects for.</p>
        </div>
        <Button render={<Link href="/admin/clients/new" />} nativeButton={false}>
          <Plus className="size-4" />
          New client
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form action="/admin/clients" className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="search" defaultValue={filter.search ?? ""} placeholder="Search clients…" className="pl-9" />
        </form>
        <div className="flex flex-wrap gap-1">
          <Link href="/admin/clients" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!activeStatus ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>
            All
          </Link>
          {STATUSES.map((st) => (
            <Link key={st} href={`/admin/clients?status=${st}`} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${activeStatus === st ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}>
              {CLIENT_STATUS_LABEL[st]}
            </Link>
          ))}
        </div>
      </div>

      <ClientsTable items={items} />
      <DataPagination meta={meta} noun="client" />
    </div>
  );
}
