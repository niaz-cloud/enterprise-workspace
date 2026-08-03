import { cn } from "@/lib/utils";

export function PricingPill({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[16px] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px]",
        className
      )}
    >
      {label}
    </span>
  );
}
