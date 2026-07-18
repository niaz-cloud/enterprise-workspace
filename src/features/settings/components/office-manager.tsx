"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Star, LoaderCircle } from "lucide-react";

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
import { TextField, NumberField, ToggleRow } from "@/features/settings/components/settings-fields";
import { createOfficeAction, updateOfficeAction, deleteOfficeAction } from "@/features/settings/actions/settings-actions";
import type { OfficeView } from "@/features/settings/types";

type FormState = {
  name: string;
  city: string;
  country: string;
  type: string;
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  mapsQuery: string;
  isPrimary: boolean;
  isPublished: boolean;
  displayOrder: number;
};

const s = (v: string | null) => v ?? "";

function toForm(o?: OfficeView): FormState {
  return {
    name: s(o?.name ?? null),
    city: o?.city ?? "",
    country: s(o?.country ?? null),
    type: o?.type ?? "Office",
    address: s(o?.address ?? null),
    phone: s(o?.phone ?? null),
    email: s(o?.email ?? null),
    workingHours: s(o?.workingHours ?? null),
    mapsQuery: s(o?.mapsQuery ?? null),
    isPrimary: o?.isPrimary ?? false,
    isPublished: o?.isPublished ?? true,
    displayOrder: o?.displayOrder ?? 0,
  };
}

function OfficeEditor({ office, onDone, onCancel }: { office?: OfficeView; onDone: () => void; onCancel: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(toForm(office));
  const [pending, start] = useTransition();
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((p) => ({ ...p, [k]: v }));

  function save() {
    start(async () => {
      const result = office ? await updateOfficeAction(office.id, form) : await createOfficeAction(form);
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        onDone();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Office name" value={form.name} onChange={(v) => set("name", v)} placeholder="Headquarters" />
        <TextField label="Type" value={form.type} onChange={(v) => set("type", v)} placeholder="HQ / Branch" />
        <TextField label="City" value={form.city} onChange={(v) => set("city", v)} />
        <TextField label="Country" value={form.country} onChange={(v) => set("country", v)} />
        <TextField label="Email" type="email" value={form.email} onChange={(v) => set("email", v)} />
        <TextField label="Phone" value={form.phone} onChange={(v) => set("phone", v)} />
        <TextField label="Working hours" value={form.workingHours} onChange={(v) => set("workingHours", v)} />
        <NumberField label="Display order" value={form.displayOrder} onChange={(v) => set("displayOrder", v)} min={0} max={999} />
      </div>
      <TextField label="Address" value={form.address} onChange={(v) => set("address", v)} />
      <TextField label="Google Maps URL" value={form.mapsQuery} onChange={(v) => set("mapsQuery", v)} placeholder="https://maps.google.com/…" />
      <div className="divide-y divide-border rounded-lg border border-border px-4">
        <ToggleRow label="Primary office" checked={form.isPrimary} onChange={(v) => set("isPrimary", v)} />
        <ToggleRow label="Published" description="Show on the public contact page" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="button" onClick={save} disabled={pending || !form.city.trim()}>
          {pending && <LoaderCircle className="size-4 animate-spin" />}
          {office ? "Save office" : "Add office"}
        </Button>
      </div>
    </div>
  );
}

export function OfficeManager({ offices }: { offices: OfficeView[] }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [pending, start] = useTransition();

  function remove(id: string) {
    start(async () => {
      const result = await deleteOfficeAction(id);
      toast({ title: result.ok ? (result.message ?? "Deleted") : result.error, variant: result.ok ? "success" : "error" });
    });
  }

  return (
    <div className="space-y-4">
      {editing === "new" ? (
        <OfficeEditor onDone={() => setEditing(null)} onCancel={() => setEditing(null)} />
      ) : (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="size-4" />
            Add office
          </Button>
        </div>
      )}

      {offices.length === 0 && editing !== "new" ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">
          No office locations yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {offices.map((office) =>
            editing === office.id ? (
              <li key={office.id}>
                <OfficeEditor office={office} onDone={() => setEditing(null)} onCancel={() => setEditing(null)} />
              </li>
            ) : (
              <li key={office.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    {office.name || office.city}
                    {office.isPrimary && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        <Star className="size-3" /> Primary
                      </span>
                    )}
                    {!office.isPublished && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">Hidden</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {[office.city, office.country].filter(Boolean).join(", ")}
                    {office.type ? ` · ${office.type}` : ""}
                  </p>
                </div>
                <div className={cn("flex shrink-0 items-center gap-1")}>
                  <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEditing(office.id)}>
                    <Pencil className="size-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger render={<Button variant="ghost" size="icon" aria-label="Delete" disabled={pending} />}>
                      <Trash2 className="size-4 text-muted-foreground" />
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this office?</AlertDialogTitle>
                        <AlertDialogDescription>This removes it from the contact page. This can’t be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel render={<Button variant="outline" size="sm" />}>Cancel</AlertDialogCancel>
                        <Button variant="destructive" size="sm" onClick={() => remove(office.id)} disabled={pending}>
                          Delete
                        </Button>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}
