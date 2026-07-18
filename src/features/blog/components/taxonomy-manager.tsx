"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CategoryModel, TagModel } from "@/features/blog/types";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  createTagAction,
  deleteTagAction,
} from "@/features/blog/actions/taxonomy-actions";

export function TaxonomyManager({
  categories,
  tags,
}: {
  categories: CategoryModel[];
  tags: TagModel[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  const [newTag, setNewTag] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, onOk?: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        onOk?.();
        router.refresh();
      } else {
        setError(result.error ?? "Action failed.");
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Categories */}
      <div className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">Categories</h2>
        <div className="space-y-2">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} isPending={isPending} run={run} />
          ))}
          {categories.length === 0 && <p className="text-sm text-muted-foreground">No categories yet.</p>}
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="space-y-2">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} placeholder="Engineering" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Description (optional)</Label>
              <Input value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
            </div>
            <Button
              size="sm"
              disabled={isPending || !newCategory.name.trim()}
              onClick={() => run(() => createCategoryAction(newCategory), () => setNewCategory({ name: "", description: "" }))}
            >
              <Plus className="size-3.5" />Add category
            </Button>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">Tags</h2>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <span key={t.id} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-sm">
              {t.name}
              <span className="text-xs text-muted-foreground">{t.postCount ?? 0}</span>
              <button type="button" onClick={() => run(() => deleteTagAction(t.id))} disabled={isPending} aria-label={`Delete ${t.name}`} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="size-3" />
              </button>
            </span>
          ))}
          {tags.length === 0 && <p className="text-sm text-muted-foreground">No tags yet.</p>}
        </div>
        <div className="flex gap-2">
          <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run(() => createTagAction({ name: newTag }), () => setNewTag(""))} placeholder="New tag" />
          <Button size="sm" disabled={isPending || !newTag.trim()} onClick={() => run(() => createTagAction({ name: newTag }), () => setNewTag(""))}>
            <Plus className="size-3.5" />Add
          </Button>
        </div>
      </div>

      {error && <p className="text-xs text-destructive lg:col-span-2">{error}</p>}
    </div>
  );
}

function CategoryRow({
  category,
  isPending,
  run,
}: {
  category: CategoryModel;
  isPending: boolean;
  run: (fn: () => Promise<{ ok: boolean; error?: string }>, onOk?: () => void) => void;
}) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description ?? "");

  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3">
      <Input value={name} onChange={(e) => setName(e.target.value)} className="flex-1" aria-label="Category name" />
      <Input value={description} onChange={(e) => setDescription(e.target.value)} className="flex-1" placeholder="Description" aria-label="Category description" />
      <span className="text-xs text-muted-foreground">{category.postCount}</span>
      <Button size="icon" variant="ghost" aria-label="Save category" disabled={isPending} onClick={() => run(() => updateCategoryAction(category.id, { name, description }))}>
        <Save className="size-4" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Delete category" disabled={isPending} onClick={() => run(() => deleteCategoryAction(category.id))} className="text-destructive hover:text-destructive">
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
