"use client";

import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addApplicationNoteAction } from "@/features/careers/actions/application-actions";

export function ApplicationNoteForm({ applicationId }: { applicationId: string }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!note.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await addApplicationNoteAction(applicationId, note.trim());
      if (result.ok) setNote("");
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder="Add an internal note about this candidate…"
        aria-label="Internal note"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button type="submit" size="sm" disabled={isPending || !note.trim()}>
        {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
        Add note
      </Button>
    </form>
  );
}
