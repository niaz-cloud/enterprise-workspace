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
  APPLICATION_STATUS_ORDER,
  APPLICATION_STATUS_LABELS,
  applicationStatusLabel,
} from "@/features/careers/lib/constants";
import { updateApplicationStatusAction } from "@/features/careers/actions/application-actions";

export function ApplicationStatusControl({
  applicationId,
  status,
}: {
  applicationId: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [committed, setCommitted] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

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
      const result = await updateApplicationStatusAction(applicationId, next);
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
          <SelectTrigger className="h-9 w-56">
            <SelectValue>
              {(v: string | null) => (v ? applicationStatusLabel(v) : "")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {APPLICATION_STATUS_ORDER.map((s) => (
              <SelectItem key={s} value={s}>
                {APPLICATION_STATUS_LABELS[s]}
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
