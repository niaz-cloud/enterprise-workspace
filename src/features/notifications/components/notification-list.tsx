"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, RotateCcw, Archive, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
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
import { NotificationItem } from "@/features/notifications/components/notification-item";
import {
  markReadAction,
  markUnreadAction,
  archiveNotificationAction,
  deleteNotificationAction,
  type ActionResult,
} from "@/features/notifications/actions/notification-actions";
import type { NotificationListItem } from "@/features/notifications/types";

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function NotificationRow({ item }: { item: NotificationListItem }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  function run(action: () => Promise<ActionResult>, success: string) {
    start(async () => {
      const result = await action();
      if (result.ok) {
        toast({ title: success, variant: "success" });
        router.refresh();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  const body = <NotificationItem item={item} />;

  return (
    <div className="group flex items-start gap-3 p-4 transition-colors hover:bg-muted/40">
      {item.url ? (
        <Link
          href={item.url}
          onClick={() => {
            if (!item.isRead) void markReadAction({ id: item.id });
          }}
          className="min-w-0 flex-1"
        >
          {body}
        </Link>
      ) : (
        <div className="min-w-0 flex-1">{body}</div>
      )}

      <div className={cn("flex shrink-0 items-center gap-0.5 transition-opacity", "opacity-0 focus-within:opacity-100 group-hover:opacity-100")}>
        {item.isRead ? (
          <IconButton label="Mark as unread" disabled={pending} onClick={() => run(() => markUnreadAction({ id: item.id }), "Marked as unread")}>
            <RotateCcw className="size-4" />
          </IconButton>
        ) : (
          <IconButton label="Mark as read" disabled={pending} onClick={() => run(() => markReadAction({ id: item.id }), "Marked as read")}>
            <Check className="size-4" />
          </IconButton>
        )}
        {!item.isArchived && (
          <IconButton label="Archive" disabled={pending} onClick={() => run(() => archiveNotificationAction({ id: item.id }), "Archived")}>
            <Archive className="size-4" />
          </IconButton>
        )}

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogTrigger
            render={
              <button
                type="button"
                aria-label="Delete"
                title="Delete"
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              />
            }
          >
            <Trash2 className="size-4" />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete notification?</AlertDialogTitle>
              <AlertDialogDescription>This removes it from your inbox. This can’t be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel render={<Button variant="outline" size="sm" />}>Cancel</AlertDialogCancel>
              <Button
                variant="destructive"
                size="sm"
                disabled={pending}
                onClick={() => {
                  setConfirmOpen(false);
                  run(() => deleteNotificationAction({ id: item.id }), "Notification deleted");
                }}
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

export function NotificationList({ items }: { items: NotificationListItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <p className="text-sm font-medium text-foreground">No notifications here</p>
        <p className="mt-1 text-sm text-muted-foreground">You’re all caught up.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item) => (
        <NotificationRow key={item.id} item={item} />
      ))}
    </div>
  );
}
