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

const partners = [
  { icon: Landmark, label: "Public Sector Agency" },
  { icon: Banknote, label: "FinTech Platform" },
  { icon: ShoppingCart, label: "E-commerce Retailer" },
  { icon: HeartPulse, label: "Healthcare Provider" },
  { icon: Truck, label: "Logistics Network" },
  { icon: Factory, label: "Manufacturing Group" },
  { icon: GraduationCap, label: "EdTech Platform" },
  { icon: Radio, label: "Telecom Operator" },
];

const track = [...partners, ...partners];

export function TrustedBy() {
  return (
    <section className="border-b border-border bg-section py-14">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Trusted by teams across regulated, high-growth industries
        </p>
      </div>

      <div className="relative mt-8 overflow-hidden scroll-fade-x">
        <div className="flex w-max animate-[marquee_32s_linear_infinite] gap-4 px-6 hover:[animation-play-state:paused]">
          {track.map((partner, i) => (
            <div
              key={`${partner.label}-${i}`}
              className="flex w-52 shrink-0 items-center gap-3 rounded-xl border border-border bg-background px-4 py-3.5 opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0"
            >
              <partner.icon className="size-5 shrink-0 text-primary" strokeWidth={1.75} />
              <span className="text-sm font-medium text-foreground/80">
                {partner.label}
              </span>
            </div>
          ))}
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
