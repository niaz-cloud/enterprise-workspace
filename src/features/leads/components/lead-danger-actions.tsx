"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Trash2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  archiveLeadAction,
  restoreLeadAction,
  deleteLeadAction,
} from "@/features/leads/actions/lead-admin-actions";

export function LeadDangerActions({
  leadId,
  isArchived,
}: {
  leadId: string;
  isArchived: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  function toggleArchive() {
    setError(null);
    startTransition(async () => {
      const result = isArchived
        ? await restoreLeadAction(leadId)
        : await archiveLeadAction(leadId);
      if (!result.ok) setError(result.error);
    });
  }

  function onDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteLeadAction(leadId);
      if (result.ok) {
        router.push("/admin/leads");
      } else {
        setError(result.error);
        setDeleteOpen(false);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleArchive}
          disabled={isPending}
        >
          {isArchived ? (
            <ArchiveRestore className="size-3.5" />
          ) : (
            <Archive className="size-3.5" />
          )}
          {isArchived ? "Restore" : "Archive"}
        </Button>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogTrigger
            render={
              <Button variant="destructive" size="sm" disabled={isPending} />
            }
          >
            <Trash2 className="size-3.5" />
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes the lead, its notes, and status
                history. This action cannot be undone. (An audit entry is kept.)
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                render={<Button variant="outline" size="sm" />}
              >
                Cancel
              </AlertDialogCancel>
              <Button
                variant="destructive"
                size="sm"
                onClick={onDelete}
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <LoaderCircle className="size-3.5 animate-spin" />
                    Deleting…
                  </>
                ) : (
                  "Delete lead"
                )}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
