"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { useToast } from "@/components/ui/toast";
import { formatMoney } from "@/features/sales/lib/format";
import { StageBadge, PriorityBadge } from "@/features/sales/components/badges";
import { deleteOpportunityAction } from "@/features/sales/actions/opportunity-actions";
import type { OpportunityListItem } from "@/features/sales/types";

export function OpportunitiesTable({ items, canManage }: { items: OpportunityListItem[]; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();

  function remove(id: string, title: string) {
    if (!confirm(`Delete “${title}”? This cannot be undone.`)) return;
    start(async () => {
      const r = await deleteOpportunityAction(id);
      toast({ title: r.ok ? "Opportunity deleted" : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  if (items.length === 0) {
    return <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No opportunities yet.</div>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Deal</th>
            <th className="px-4 py-3 font-medium">Stage</th>
            <th className="px-4 py-3 font-medium">Value</th>
            <th className="px-4 py-3 font-medium">Prob.</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Owner</th>
            <th className="px-4 py-3 font-medium">Close</th>
            {canManage && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((o) => (
            <tr key={o.id} className="hover:bg-muted/30">
              <td className="px-4 py-3">
                <Link href={`/admin/sales/opportunities/${o.id}`} className="font-medium text-foreground hover:text-primary">{o.title}</Link>
                <p className="text-xs text-muted-foreground">{o.companyName}</p>
              </td>
              <td className="px-4 py-3"><StageBadge stage={o.stage} /></td>
              <td className="px-4 py-3 font-medium text-foreground">{formatMoney(o.value, o.currency)}</td>
              <td className="px-4 py-3 text-muted-foreground">{o.probability}%</td>
              <td className="px-4 py-3"><PriorityBadge priority={o.priority} /></td>
              <td className="px-4 py-3 text-muted-foreground">{o.ownerName ?? "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{o.expectedCloseDate ? new Date(o.expectedCloseDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
              {canManage && (
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(o.id, o.title)} aria-label="Delete" className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
