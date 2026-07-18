"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";
import { RANGE_PRESETS } from "@/features/analytics/lib/date-range";

const inputClass = "h-8 rounded-lg border border-border bg-background px-2 text-xs text-foreground";

export function DateRangePicker() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const preset = sp.get("preset") ?? "30d";

  function setPreset(key: string) {
    const p = new URLSearchParams(sp.toString());
    p.set("preset", key);
    p.delete("from");
    p.delete("to");
    router.push(`${pathname}?${p.toString()}`);
  }

  function setCustom(key: "from" | "to", value: string) {
    const p = new URLSearchParams(sp.toString());
    p.set("preset", "custom");
    if (value) p.set(key, value);
    else p.delete(key);
    router.push(`${pathname}?${p.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap rounded-lg border border-border p-0.5">
        {RANGE_PRESETS.map((r) => (
          <button
            key={r.key}
            onClick={() => setPreset(r.key)}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
              preset === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={sp.get("from") ?? ""}
          onChange={(e) => setCustom("from", e.target.value)}
          className={inputClass}
          aria-label="From date"
        />
        <span className="text-xs text-muted-foreground">→</span>
        <input
          type="date"
          value={sp.get("to") ?? ""}
          onChange={(e) => setCustom("to", e.target.value)}
          className={inputClass}
          aria-label="To date"
        />
      </div>
    </div>
  );
}
