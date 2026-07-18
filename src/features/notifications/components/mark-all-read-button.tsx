"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { markAllReadAction } from "@/features/notifications/actions/notification-actions";

export function MarkAllReadButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  function onClick() {
    start(async () => {
      const result = await markAllReadAction();
      if (result.ok) {
        toast({ title: "All notifications marked read", variant: "success" });
        router.refresh();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={pending || disabled}>
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCheck className="size-4" />}
      Mark all read
    </Button>
  );
}
