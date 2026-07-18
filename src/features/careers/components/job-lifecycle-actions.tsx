"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  LoaderCircle,
} from "lucide-react";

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
  publishJobAction,
  unpublishJobAction,
  closeJobAction,
  reopenJobAction,
  duplicateJobAction,
  archiveJobAction,
  restoreJobAction,
  deleteJobAction,
} from "@/features/careers/actions/job-actions";

export function JobLifecycleActions({
  jobId,
  isPublished,
  isClosed,
  isArchived,
  applicationCount,
}: {
  jobId: string;
  isPublished: boolean;
  isClosed: boolean;
  isArchived: boolean;
  applicationCount: number;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  function run(fn: () => Promise<{ ok: boolean; error?: string; id?: string }>, onOk?: (id?: string) => void) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) onOk?.(result.id);
      else setError(result.error ?? "Action failed.");
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-heading text-base font-semibold text-foreground">Actions</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() =>
            run(() => (isPublished ? unpublishJobAction(jobId) : publishJobAction(jobId)))
          }
        >
          {isPublished ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          {isPublished ? "Unpublish" : "Publish"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => run(() => (isClosed ? reopenJobAction(jobId) : closeJobAction(jobId)))}
        >
          {isClosed ? <LockOpen className="size-3.5" /> : <Lock className="size-3.5" />}
          {isClosed ? "Reopen" : "Close"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => run(() => duplicateJobAction(jobId), (id) => id && router.push(`/admin/jobs/${id}`))}
        >
          <Copy className="size-3.5" />
          Duplicate
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => run(() => (isArchived ? restoreJobAction(jobId) : archiveJobAction(jobId)))}
        >
          {isArchived ? <ArchiveRestore className="size-3.5" /> : <Archive className="size-3.5" />}
          {isArchived ? "Restore" : "Archive"}
        </Button>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogTrigger
            render={<Button variant="destructive" size="sm" disabled={isPending} />}
          >
            <Trash2 className="size-3.5" />
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this job?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes the job
                {applicationCount > 0
                  ? ` and its ${applicationCount} application${applicationCount === 1 ? "" : "s"} (including resumes and history)`
                  : ""}
                . This cannot be undone. Consider archiving instead.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel render={<Button variant="outline" size="sm" />}>
                Cancel
              </AlertDialogCancel>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() =>
                  run(() => deleteJobAction(jobId), () => router.push("/admin/jobs"))
                }
              >
                {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : "Delete job"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
