"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Megaphone, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { broadcastAction } from "@/features/notifications/actions/notification-actions";
import {
  NOTIFICATION_TYPES,
  NOTIFICATION_PRIORITIES,
} from "@/features/notifications/validation/schemas";

const selectClass =
  "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";

export function BroadcastDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<(typeof NOTIFICATION_TYPES)[number]>("INFO");
  const [priority, setPriority] = useState<(typeof NOTIFICATION_PRIORITIES)[number]>("MEDIUM");
  const [pending, start] = useTransition();

  function submit() {
    start(async () => {
      const result = await broadcastAction({ title, body, type, priority });
      if (result.ok) {
        toast({ title: "System notice broadcast", variant: "success" });
        setOpen(false);
        setTitle("");
        setBody("");
        router.refresh();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
        <Megaphone className="size-4" />
        Broadcast
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Send a system notice</AlertDialogTitle>
          <AlertDialogDescription>
            Delivered in-app to everyone with dashboard access (respecting their preferences).
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="broadcast-title">Title</Label>
            <Input id="broadcast-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Scheduled maintenance" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="broadcast-body">Message</Label>
            <Textarea id="broadcast-body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="We’ll be performing maintenance tonight…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="broadcast-type">Type</Label>
              <select id="broadcast-type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className={selectClass}>
                {NOTIFICATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0) + t.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="broadcast-priority">Priority</Label>
              <select id="broadcast-priority" value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} className={selectClass}>
                {NOTIFICATION_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0) + p.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel render={<Button variant="outline" size="sm" />}>Cancel</AlertDialogCancel>
          <Button size="sm" disabled={pending || !title.trim() || !body.trim()} onClick={submit}>
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            Send notice
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
