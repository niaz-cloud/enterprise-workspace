"use client";

import { useState, useTransition, type FormEvent } from "react";
import { LoaderCircle, CalendarPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  INTERVIEW_TYPE_ORDER,
  INTERVIEW_TYPE_LABELS,
  labelEnum,
} from "@/features/careers/lib/constants";
import { scheduleInterviewAction } from "@/features/careers/actions/application-actions";

export function ScheduleInterviewForm({ applicationId }: { applicationId: string }) {
  const [type, setType] = useState<string>("TECHNICAL");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (!scheduledAt) {
      setError("Pick a date and time.");
      return;
    }
    startTransition(async () => {
      const result = await scheduleInterviewAction(applicationId, {
        type,
        scheduledAt,
        durationMinutes: Number(durationMinutes) || 60,
        location,
        notes,
      });
      if (result.ok) {
        setSuccess(true);
        setScheduledAt("");
        setLocation("");
        setNotes("");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="interviewType">Type</Label>
          <Select value={type} onValueChange={(v) => setType(v ?? "TECHNICAL")}>
            <SelectTrigger id="interviewType" className="h-9 w-full">
              <SelectValue>
                {(v: string | null) => (v ? labelEnum(INTERVIEW_TYPE_LABELS, v) : "")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {INTERVIEW_TYPE_ORDER.map((t) => (
                <SelectItem key={t} value={t}>
                  {labelEnum(INTERVIEW_TYPE_LABELS, t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="scheduledAt">Date &amp; time</Label>
          <Input
            id="scheduledAt"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="h-9"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="durationMinutes">Duration (minutes)</Label>
          <Input
            id="durationMinutes"
            type="number"
            min={15}
            step={15}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            className="h-9"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="interviewLocation">Location / link</Label>
          <Input
            id="interviewLocation"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Google Meet link or office"
            className="h-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="interviewNotes">Notes (optional)</Label>
        <Textarea
          id="interviewNotes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {success && (
        <p className="text-xs text-success">
          Interview scheduled — an invitation email was sent to the candidate.
        </p>
      )}
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? (
          <LoaderCircle className="size-3.5 animate-spin" />
        ) : (
          <CalendarPlus className="size-3.5" />
        )}
        Schedule interview
      </Button>
    </form>
  );
}
