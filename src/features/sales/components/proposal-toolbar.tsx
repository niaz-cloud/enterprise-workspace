"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2, XCircle, Copy, GitBranch, Printer, Pencil, Trash2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  setProposalStatusAction,
  duplicateProposalAction,
  newProposalVersionAction,
  deleteProposalAction,
} from "@/features/sales/actions/proposal-actions";
import type { ProposalStatus } from "@/features/sales/types";

export function ProposalToolbar({ id, status, canManage }: { id: string; status: ProposalStatus; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  function run(fn: () => Promise<{ ok: boolean; error?: string; message?: string; id?: string }>, redirectToId = false) {
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? r.message ?? "Done" : r.error ?? "Failed", variant: r.ok ? "success" : "error" });
      if (r.ok) {
        if (redirectToId && r.id) router.push(`/admin/sales/proposals/${r.id}`);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="size-4" />Print / PDF</Button>

      {canManage && (
        <>
          <Button variant="outline" size="sm" render={<Link href={`/admin/sales/proposals/${id}/edit`} />} nativeButton={false}>
            <Pencil className="size-4" />Edit
          </Button>

          {status === "DRAFT" && (
            <Button size="sm" onClick={() => run(() => setProposalStatusAction(id, { status: "SENT" }))} disabled={pending}>
              <Send className="size-4" />Mark sent
            </Button>
          )}
          {(status === "DRAFT" || status === "SENT") && (
            <>
              <Button size="sm" onClick={() => run(() => setProposalStatusAction(id, { status: "ACCEPTED" }))} disabled={pending}>
                <CheckCircle2 className="size-4" />Accept & onboard
              </Button>
              <Button variant="outline" size="sm" onClick={() => run(() => setProposalStatusAction(id, { status: "REJECTED" }))} disabled={pending}>
                <XCircle className="size-4" />Reject
              </Button>
            </>
          )}

          <Button variant="outline" size="sm" onClick={() => run(() => duplicateProposalAction(id), true)} disabled={pending}>
            <Copy className="size-4" />Duplicate
          </Button>
          <Button variant="outline" size="sm" onClick={() => run(() => newProposalVersionAction(id), true)} disabled={pending}>
            <GitBranch className="size-4" />New version
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Delete this proposal?")) run(async () => {
                const r = await deleteProposalAction(id);
                if (r.ok) router.push("/admin/sales/proposals");
                return r;
              });
            }}
            disabled={pending}
          >
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}Delete
          </Button>
        </>
      )}
    </div>
  );
}
