"use client";

import { useState, useTransition } from "react";
import { Send, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { testEmailAction } from "@/features/settings/actions/settings-actions";

export function TestEmailBox({ defaultTo }: { defaultTo: string }) {
  const { toast } = useToast();
  const [to, setTo] = useState(defaultTo);
  const [pending, start] = useTransition();

  function send() {
    start(async () => {
      const result = await testEmailAction({ to });
      toast({ title: result.ok ? (result.message ?? "Sent") : result.error, variant: result.ok ? "success" : "error" });
    });
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-medium text-foreground">Send a test email</p>
      <p className="mt-0.5 text-xs text-muted-foreground">Verifies your delivery configuration end-to-end.</p>
      <div className="mt-3 flex gap-2">
        <Input type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@example.com" className="max-w-xs" />
        <Button type="button" onClick={send} disabled={pending || !to.trim()}>
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
          Send test
        </Button>
      </div>
    </div>
  );
}
