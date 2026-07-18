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
  archiveApplicationAction,
  restoreApplicationAction,
  deleteApplicationAction,
} from "@/features/careers/actions/application-actions";

export function ApplicationDangerActions({
  applicationId,
  isArchived,
}: {
  applicationId: string;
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
        ? await restoreApplicationAction(applicationId)
        : await archiveApplicationAction(applicationId);
      if (!result.ok) setError(result.error);
    });
  }

  function onDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteApplicationAction(applicationId);
      if (result.ok) router.push("/admin/applications");
      else {
        setError(result.error);
        setDeleteOpen(false);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={toggleArchive} disabled={isPending}>
          {isArchived ? <ArchiveRestore className="size-3.5" /> : <Archive className="size-3.5" />}
          {isArchived ? "Restore" : "Archive"}
        </Button>
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogTrigger render={<Button variant="destructive" size="sm" disabled={isPending} />}>
            <Trash2 className="size-3.5" />
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this application?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes the application, its resume, notes, and
                history. This cannot be undone. (An audit entry is kept.)
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel render={<Button variant="outline" size="sm" />}>
                Cancel
              </AlertDialogCancel>
              <Button variant="destructive" size="sm" onClick={onDelete} disabled={isPending}>
                {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : "Delete"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
