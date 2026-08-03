"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Layers } from "lucide-react";

import { PageMetaForm } from "@/features/cms/components/page-meta-form";
import { SectionCard } from "@/features/cms/components/section-card";
import { AddSectionPicker } from "@/features/cms/components/add-section-picker";
import { SeoForm } from "@/features/cms/components/seo-form";
import type { PageModel, SectionModel } from "@/features/cms/types";
import { reorderSectionsAction } from "@/features/cms/actions/page-actions";

export function PageEditor({ page }: { page: PageModel }) {
  const router = useRouter();
  const [sections, setSections] = useState<SectionModel[]>(page.sections);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Re-sync from the server whenever the set/order of sections changes (after
  // add / delete / duplicate / reorder triggers router.refresh()). Adjusting
  // state during render is the supported pattern for deriving from new props.
  const incomingKey = page.sections.map((s) => `${s.id}:${s.isPublished}`).join("|");
  const [syncedKey, setSyncedKey] = useState(incomingKey);
  if (incomingKey !== syncedKey) {
    setSyncedKey(incomingKey);
    setSections(page.sections);
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = sections.slice();
    [next[index], next[target]] = [next[target], next[index]];
    setSections(next);
    setError(null);
    startTransition(async () => {
      const result = await reorderSectionsAction(page.id, next.map((s) => s.id));
      if (result.ok) router.refresh();
      else {
        setError(result.error ?? "Failed to reorder.");
        setSections(page.sections);
      }
    });
  }

  return (
    <div className="space-y-8">
      <PageMetaForm page={page} />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <Layers className="size-4 text-primary" />
            Sections
            {isPending && <LoaderCircle className="size-3.5 animate-spin text-muted-foreground" />}
          </h2>
          <span className="text-xs text-muted-foreground">{sections.length} section{sections.length === 1 ? "" : "s"}</span>
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        {sections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
            No sections yet. Add your first section below.
          </div>
        ) : (
          <div className="space-y-4">
            {sections.map((section, i) => (
              <SectionCard
                key={section.id}
                section={section}
                index={i}
                total={sections.length}
                onMove={move}
                structureLocked={page.isSystem}
              />
            ))}
          </div>
        )}

        {page.isSystem ? (
          <p className="text-xs text-muted-foreground">
            Section structure is locked to the approved Figma page. Content and media remain editable.
          </p>
        ) : (
          <AddSectionPicker pageId={page.id} />
        )}
      </div>

      <SeoForm pageId={page.id} seo={page.seo} />
    </div>
  );
}
