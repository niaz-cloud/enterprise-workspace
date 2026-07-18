"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { BlockCard } from "@/features/blog/components/block-card";
import { BLOCK_DEFINITIONS, BLOCK_TYPES, type Block, type BlockType } from "@/features/blog/lib/blocks";

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `b-${Math.abs(Date.now() ^ (Math.floor(performance.now() * 1000) || 0)).toString(36)}`;
  }
}

export function BlockEditor({
  value,
  onChange,
}: {
  value: Block[];
  onChange: (blocks: Block[]) => void;
}) {
  function add(type: BlockType) {
    const def = BLOCK_DEFINITIONS[type];
    onChange([...value, { id: newId(), type, data: { ...def.defaultData } }]);
  }
  function update(index: number, data: Record<string, unknown>) {
    const next = value.slice();
    next[index] = { ...next[index], data };
    onChange(next);
  }
  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= value.length) return;
    const next = value.slice();
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }
  function duplicate(index: number) {
    const next = value.slice();
    next.splice(index + 1, 0, { ...value[index], id: newId(), data: { ...value[index].data } });
    onChange(next);
  }
  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      {value.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          No content yet. Add your first block below.
        </div>
      ) : (
        <div className="space-y-3">
          {value.map((block, i) => (
            <BlockCard
              key={block.id}
              block={block}
              index={i}
              total={value.length}
              onChange={(data) => update(i, data)}
              onMove={move}
              onDuplicate={() => duplicate(i)}
              onDelete={() => remove(i)}
            />
          ))}
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          <Plus className="size-4" />
          Add block
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-96 overflow-y-auto">
          {BLOCK_TYPES.map((type) => (
            <DropdownMenuItem key={type} onClick={() => add(type)}>
              <div>
                <p className="text-sm font-medium">{BLOCK_DEFINITIONS[type].label}</p>
                <p className="text-xs text-muted-foreground">{BLOCK_DEFINITIONS[type].description}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
