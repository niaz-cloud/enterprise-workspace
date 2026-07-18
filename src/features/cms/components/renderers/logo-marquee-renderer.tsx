"use client";

import {
  Landmark,
  ShoppingCart,
  HeartPulse,
  Truck,
  Factory,
  GraduationCap,
  Banknote,
  Radio,
} from "lucide-react";

import { str, list, type Content } from "@/features/cms/lib/content";

const ICONS = [Landmark, Banknote, ShoppingCart, HeartPulse, Truck, Factory, GraduationCap, Radio];

export function LogoMarqueeRenderer({ content }: { content: Content }) {
  const eyebrow = str(content, "eyebrow");
  const items = list(content, "items");
  if (items.length === 0) return null;

  const track = [...items, ...items];

  return (
    <section className="border-b border-border bg-section py-14">
      {eyebrow && (
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {eyebrow}
          </p>
        </div>
      )}

      <div className="relative mt-8 overflow-hidden scroll-fade-x">
        <div className="flex w-max animate-[marquee_32s_linear_infinite] gap-4 px-6 hover:[animation-play-state:paused]">
          {track.map((label, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <div
                key={`${label}-${i}`}
                className="flex w-52 shrink-0 items-center gap-3 rounded-xl border border-border bg-background px-4 py-3.5 opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0"
              >
                <Icon className="size-5 shrink-0 text-primary" strokeWidth={1.75} />
                <span className="text-sm font-medium text-foreground/80">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
