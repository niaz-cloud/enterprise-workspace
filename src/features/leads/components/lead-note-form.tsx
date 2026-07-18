"use client";

import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addLeadNoteAction } from "@/features/leads/actions/lead-admin-actions";

export function LeadNoteForm({ leadId }: { leadId: string }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!note.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await addLeadNoteAction(leadId, note.trim());
      if (result.ok) {
        setNote("");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder="Add an internal note…"
        aria-label="Internal note"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button type="submit" size="sm" disabled={isPending || !note.trim()}>
        {isPending ? (
          <>
            <LoaderCircle className="size-3.5 animate-spin" />
            Saving…
          </>
        ) : (
          <>
            <Plus className="size-3.5" />
            Add note
          </>
        )}
      </Button>
    </form>
  );
}
