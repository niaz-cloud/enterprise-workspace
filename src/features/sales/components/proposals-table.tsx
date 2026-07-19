import Link from "next/link";

import { formatMoney } from "@/features/sales/lib/format";
import { ProposalStatusBadge } from "@/features/sales/components/badges";
import type { ProposalListItem } from "@/features/sales/types";

export function ProposalsTable({ items }: { items: ProposalListItem[] }) {
  if (items.length === 0) {
    return <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No proposals yet.</div>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Proposal</th>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Ver.</th>
            <th className="px-4 py-3 font-medium">Total</th>
            <th className="px-4 py-3 font-medium">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((p) => (
            <tr key={p.id} className="hover:bg-muted/30">
              <td className="px-4 py-3">
                <Link href={`/admin/sales/proposals/${p.id}`} className="font-medium text-foreground hover:text-primary">{p.title}</Link>
                <p className="text-xs text-muted-foreground">{p.number}</p>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{p.clientName}</td>
              <td className="px-4 py-3"><ProposalStatusBadge status={p.status} /></td>
              <td className="px-4 py-3 text-muted-foreground">v{p.version}</td>
              <td className="px-4 py-3 font-medium text-foreground">{formatMoney(p.total, p.currency)}</td>
              <td className="px-4 py-3 text-muted-foreground">{new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
