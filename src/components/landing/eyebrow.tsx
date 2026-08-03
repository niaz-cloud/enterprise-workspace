import { cn } from "@/lib/utils";

export function LandingEyebrow({
  label,
  variant = "dark",
  bgClassName = "bg-white",
  className,
}: {
  label: string;
  variant?: "dark" | "light";
  bgClassName?: string;
  className?: string;
}) {
  const isLight = variant === "light";

  return (
    <div className={cn("relative", className)}>
      <div className={cn("absolute inset-x-0 top-1/2 border-t", isLight ? "border-white/20" : "border-[#e6e6e6]")} />
      <div className={cn("relative inline-flex items-center gap-4 pr-[25px]", bgClassName)}>
        <span
          className={cn(
            "flex size-[60px] items-center justify-center rounded-full border",
            isLight ? "border-white/20" : "border-[#e6e6e6]"
          )}
        >
          <span className={cn("size-2 rounded-full", isLight ? "bg-white" : "bg-[#2563eb]")} />
        </span>
        <span
          className={cn(
            "font-[family-name:var(--font-midvoy-nav)] text-[19px] leading-[22.8px] font-medium",
            isLight ? "text-white" : "text-[#0a1b33]"
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
