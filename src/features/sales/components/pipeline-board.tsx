"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { PIPELINE_STAGES, STAGE_ACCENT, PRIORITY_BADGE, PRIORITY_LABEL } from "@/features/sales/lib/constants";
import { formatMoneyCompact } from "@/features/sales/lib/format";
import { moveOpportunityAction } from "@/features/sales/actions/opportunity-actions";
import type { OpportunityCard, SalesStage } from "@/features/sales/types";

export function PipelineBoard({ cards: initial, canManage }: { cards: OpportunityCard[]; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();
  const [cards, setCards] = useState(initial);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCards(initial);
  }, [initial]);

  function onDrop(stage: SalesStage) {
    const id = draggingId;
    setDraggingId(null);
    if (!id) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.stage === stage) return;
    const boardOrder = cards.filter((c) => c.stage === stage).reduce((m, c) => Math.max(m, c.boardOrder), 0) + 1;
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, stage, boardOrder } : c)));
    start(async () => {
      const r = await moveOpportunityAction({ id, stage, boardOrder });
      if (!r.ok) {
        toast({ title: r.error, variant: "error" });
        router.refresh();
      } else {
        router.refresh();
      }
    });
  }

  const byStage = (stage: SalesStage) => cards.filter((c) => c.stage === stage).sort((a, b) => a.boardOrder - b.boardOrder);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {PIPELINE_STAGES.map((col) => {
        const colCards = byStage(col.stage);
        const total = colCards.reduce((s, c) => s + c.value, 0);
        return (
          <div
            key={col.stage}
            className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-muted/30"
            onDragOver={(e) => canManage && e.preventDefault()}
            onDrop={() => canManage && onDrop(col.stage)}
          >
            <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span className={cn("size-2 rounded-full", STAGE_ACCENT[col.stage])} />
                {col.label}
              </span>
              <span className="rounded-full bg-background px-1.5 text-xs text-muted-foreground">{colCards.length}</span>
            </div>
            <div className="px-3 py-1.5 text-[11px] text-muted-foreground">{formatMoneyCompact(total)}</div>
            <div className="flex flex-1 flex-col gap-2 p-2">
              {colCards.map((card) => (
                <div
                  key={card.id}
                  draggable={canManage}
                  onDragStart={() => setDraggingId(card.id)}
                  onDragEnd={() => setDraggingId(null)}
                  className={cn(
                    "group rounded-lg border border-border bg-card p-3 shadow-sm transition-all hover:border-primary/40",
                    draggingId === card.id && "opacity-50",
                    canManage && "cursor-grab active:cursor-grabbing"
                  )}
                >
                  <Link href={`/admin/sales/opportunities/${card.id}`} className="block">
                    <p className="text-sm font-medium text-foreground">{card.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{card.companyName}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">{formatMoneyCompact(card.value, card.currency)}</span>
                      <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-medium", PRIORITY_BADGE[card.priority])}>{PRIORITY_LABEL[card.priority]}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{card.probability}%</span>
                      {card.ownerName && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary" title={card.ownerName}>
                          {card.ownerName.charAt(0)}
                        </span>
                      )}
                    </div>
                  </Link>
                </div>
              ))}
              {colCards.length === 0 && <p className="px-2 py-6 text-center text-xs text-muted-foreground">{canManage ? "Drop deals here" : "No deals"}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
