"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { deleteOpportunityAction } from "@/features/sales/actions/opportunity-actions";

export function OpportunityDeleteButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  function remove() {
    if (!confirm(`Delete “${title}”? This cannot be undone.`)) return;
    start(async () => {
      const r = await deleteOpportunityAction(id);
      if (r.ok) {
        toast({ title: "Opportunity deleted", variant: "success" });
        router.push("/admin/sales/opportunities");
        router.refresh();
      } else {
        toast({ title: r.error, variant: "error" });
      }
    });
  }

  return (
    <Button variant="outline" onClick={remove} disabled={pending}>
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
      Delete
    </Button>
  );
}
