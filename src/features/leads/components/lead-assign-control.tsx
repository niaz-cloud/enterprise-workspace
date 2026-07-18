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
import { assignLeadAction } from "@/features/leads/actions/lead-admin-actions";
import type { AssignableUser } from "@/features/leads/types";

const UNASSIGNED = "unassigned";

export function LeadAssignControl({
  leadId,
  assignedUserId,
  users,
}: {
  leadId: string;
  assignedUserId: string | null;
  users: AssignableUser[];
}) {
  const initial = assignedUserId ?? UNASSIGNED;
  const [value, setValue] = useState(initial);
  const [committed, setCommitted] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Sync to the server-provided assignee after revalidation.
  if (initial !== committed) {
    setCommitted(initial);
    setValue(initial);
  }

  function onChange(next: string | null) {
    if (!next) return;
    const previous = value;
    setValue(next);
    setError(null);
    startTransition(async () => {
      const result = await assignLeadAction(
        leadId,
        next === UNASSIGNED ? null : next
      );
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
              {(v: string | null) =>
                !v || v === UNASSIGNED
                  ? "Unassigned"
                  : (users.find((u) => u.id === v)?.name ?? "Unassigned")
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
            {users.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.name}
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
