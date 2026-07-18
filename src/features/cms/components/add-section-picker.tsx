"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { SECTION_DEFINITIONS } from "@/features/cms/lib/sections";
import { addSectionAction } from "@/features/cms/actions/page-actions";

export function AddSectionPicker({ pageId }: { pageId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function add(type: string) {
    setError(null);
    startTransition(async () => {
      const result = await addSectionAction(pageId, { type });
      if (result.ok) router.refresh();
      else setError(result.error ?? "Failed to add section.");
    });
  }

  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-4">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" disabled={isPending} />}>
          {isPending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          Add section
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-80 overflow-y-auto">
          {Object.values(SECTION_DEFINITIONS).map((def) => (
            <DropdownMenuItem key={def.type} onClick={() => add(def.type)}>
              <div>
                <p className="text-sm font-medium">{def.label}</p>
                <p className="text-xs text-muted-foreground">{def.description}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
