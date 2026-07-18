"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LEAD_STATUS_ORDER,
  LEAD_STATUS_LABELS,
  leadStatusLabel,
} from "@/features/leads/lib/constants";
import { updateLeadStatusAction } from "@/features/leads/actions/lead-admin-actions";

export function LeadStatusControl({
  leadId,
  status,
}: {
  leadId: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [committed, setCommitted] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Sync to the server-provided status after revalidation (adjust-during-render
  // instead of an effect).
  if (status !== committed) {
    setCommitted(status);
    setValue(status);
  }

  function onChange(next: string | null) {
    if (!next) return;
    const previous = value;
    setValue(next);
    setError(null);
    startTransition(async () => {
      const result = await updateLeadStatusAction(leadId, next);
      if (!result.ok) {
        setValue(previous);
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Select value={value} onValueChange={onChange} disabled={isPending}>
          <SelectTrigger className="h-9 w-48">
            <SelectValue>
              {(v: string | null) => (v ? leadStatusLabel(v) : "")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {LEAD_STATUS_ORDER.map((s) => (
              <SelectItem key={s} value={s}>
                {LEAD_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isPending && <LoaderCircle className="size-4 animate-spin text-muted-foreground" />}
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
