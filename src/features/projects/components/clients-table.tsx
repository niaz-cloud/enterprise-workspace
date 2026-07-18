"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ClientStatusBadge } from "@/features/projects/components/badges";
import { archiveClientAction } from "@/features/projects/actions/client-actions";
import type { ClientListItem } from "@/features/projects/types";

function Row({ client }: { client: ClientListItem }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  function toggleArchive() {
    start(async () => {
      const result = await archiveClientAction(client.id, !client.isArchived);
      toast({ title: result.ok ? (result.message ?? "Updated") : result.error, variant: result.ok ? "success" : "error" });
      if (result.ok) router.refresh();
    });
  }

  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/30">
      <td className="px-4 py-3">
        <Link href={`/admin/clients/${client.id}`} className="font-medium text-foreground hover:text-primary">
          {client.companyName}
        </Link>
        {client.contactPerson && <p className="text-xs text-muted-foreground">{client.contactPerson}</p>}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{client.industry ?? "—"}</td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{client.email ?? "—"}</td>
      <td className="px-4 py-3 text-center text-sm tabular-nums text-muted-foreground">{client.projectCount}</td>
      <td className="px-4 py-3"><ClientStatusBadge status={client.status} /></td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" aria-label="Edit" render={<Link href={`/admin/clients/${client.id}`} />} nativeButton={false}>
            <Pencil className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={client.isArchived ? "Restore" : "Archive"} onClick={toggleArchive} disabled={pending}>
            {client.isArchived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
          </Button>
        </div>
      </td>
    </tr>
  );
}

export function ClientsTable({ items }: { items: ClientListItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 py-16 text-center text-sm text-muted-foreground">
        No clients yet.
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Industry</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 text-center font-medium">Projects</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <Row key={c.id} client={c} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
