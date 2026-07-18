"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2, LoaderCircle, X, ImagePlus, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "@/features/media/components/media-picker";
import type { MediaPickerItem } from "@/features/media/types";
import type { AuthorModel } from "@/features/blog/types";
import {
  createAuthorAction,
  updateAuthorAction,
  deleteAuthorAction,
} from "@/features/blog/actions/author-actions";

type Draft = {
  name: string;
  position: string;
  email: string;
  linkedin: string;
  github: string;
  bio: string;
  photoMediaId: string | null;
  photoUrl: string | null;
};

function emptyDraft(): Draft {
  return { name: "", position: "", email: "", linkedin: "", github: "", bio: "", photoMediaId: null, photoUrl: null };
}

export function AuthorsManager({ authors }: { authors: AuthorModel[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {authors.map((a) => (
          <AuthorForm key={a.id} author={a} onDone={() => router.refresh()} />
        ))}
      </div>

      {creating ? (
        <AuthorForm onDone={() => { setCreating(false); router.refresh(); }} onCancel={() => setCreating(false)} />
      ) : (
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          New author
        </Button>
      )}
    </div>
  );
}

function AuthorForm({
  author,
  onDone,
  onCancel,
}: {
  author?: AuthorModel;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(
    author
      ? {
          name: author.name,
          position: author.position ?? "",
          email: author.email ?? "",
          linkedin: author.linkedin ?? "",
          github: author.github ?? "",
          bio: author.bio ?? "",
          photoMediaId: author.photoMediaId,
          photoUrl: author.photoUrl,
        }
      : emptyDraft()
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  function pickPhoto(item: MediaPickerItem) {
    set({ photoMediaId: item.id, photoUrl: item.secureUrl });
  }

  function submit() {
    setError(null);
    const input = {
      name: draft.name,
      position: draft.position,
      email: draft.email,
      linkedin: draft.linkedin,
      github: draft.github,
      bio: draft.bio,
      photoMediaId: draft.photoMediaId,
    };
    startTransition(async () => {
      const result = author ? await updateAuthorAction(author.id, input) : await createAuthorAction(input);
      if (result.ok) onDone();
      else setError(result.error ?? "Failed to save author.");
    });
  }

  function remove() {
    if (!author) return;
    startTransition(async () => {
      const result = await deleteAuthorAction(author.id);
      if (result.ok) onDone();
      else setError(result.error ?? "Failed to delete.");
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-4">
        <button type="button" onClick={() => setPickerOpen(true)} className="size-16 shrink-0 overflow-hidden rounded-full border border-border bg-muted" aria-label="Set photo">
          {draft.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={draft.photoUrl} alt={draft.name} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted-foreground"><ImagePlus className="size-5" /></span>
          )}
        </button>
        <div className="flex-1 space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Jane Doe" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Position</Label>
              <Input value={draft.position} onChange={(e) => set({ position: e.target.value })} placeholder="Principal Engineer" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="space-y-1"><Label className="text-xs">Email</Label><Input value={draft.email} onChange={(e) => set({ email: e.target.value })} /></div>
        <div className="space-y-1"><Label className="text-xs">LinkedIn</Label><Input value={draft.linkedin} onChange={(e) => set({ linkedin: e.target.value })} /></div>
        <div className="space-y-1"><Label className="text-xs">GitHub</Label><Input value={draft.github} onChange={(e) => set({ github: e.target.value })} /></div>
      </div>
      <div className="mt-3 space-y-1">
        <Label className="text-xs">Biography</Label>
        <Textarea rows={2} value={draft.bio} onChange={(e) => set({ bio: e.target.value })} />
      </div>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <div className="mt-3 flex items-center gap-2">
        <Button size="sm" onClick={submit} disabled={isPending || !draft.name.trim()}>
          {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : author ? <Save className="size-3.5" /> : <UserRound className="size-3.5" />}
          {author ? "Save" : "Create author"}
        </Button>
        {author && (
          <Button size="icon" variant="ghost" onClick={remove} disabled={isPending} className="text-destructive hover:text-destructive" aria-label="Delete author">
            <Trash2 className="size-4" />
          </Button>
        )}
        {onCancel && (
          <Button size="sm" variant="outline" onClick={onCancel} disabled={isPending}>
            <X className="size-3.5" />Cancel
          </Button>
        )}
      </div>

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={pickPhoto} imagesOnly />
    </div>
  );
}
