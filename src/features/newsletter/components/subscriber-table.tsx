"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteNewsletterSubscriberAction, setNewsletterStatusAction } from "@/features/newsletter/actions/newsletter-actions";

type Subscriber = { id: string; email: string; status: "ACTIVE" | "UNSUBSCRIBED"; source: string; subscribedAt: Date };

export function SubscriberTable({ items }: { items: Subscriber[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="px-4 py-3">Email</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Subscribed</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => <tr key={item.id}>
            <td className="px-4 py-3 font-medium text-foreground">{item.email}</td><td className="px-4 py-3 text-muted-foreground">{item.source}</td><td className="px-4 py-3">{item.status === "ACTIVE" ? "Active" : "Unsubscribed"}</td><td className="px-4 py-3 text-muted-foreground">{item.subscribedAt.toLocaleDateString()}</td>
            <td className="space-x-2 px-4 py-3 text-right"><Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(() => setNewsletterStatusAction(item.id, item.status === "ACTIVE" ? "UNSUBSCRIBED" : "ACTIVE"))}>{item.status === "ACTIVE" ? "Unsubscribe" : "Reactivate"}</Button><Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(() => deleteNewsletterSubscriberAction(item.id))}>Delete</Button></td>
          </tr>)}
          {!items.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No subscribers found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
