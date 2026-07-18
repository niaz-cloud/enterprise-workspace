import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="relative flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-brand-secondary text-primary-foreground shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4.5"
          aria-hidden="true"
        >
          <path
            d="M4 17V7l8-4 8 4v10l-8 4-8-4Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4 7l8 4 8-4M12 11v10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="font-heading text-[1.05rem] font-semibold tracking-tight">
        Nexora<span className="text-primary"> Tech</span>
      </span>
    </span>
  );
}
