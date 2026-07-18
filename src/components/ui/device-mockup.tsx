import { cn } from "@/lib/utils";

type Variant = "browser" | "mobile" | "dashboard";

function WireBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md bg-gradient-to-br from-foreground/[0.07] to-foreground/[0.03]",
        className
      )}
    />
  );
}

export function DeviceMockup({
  variant,
  label,
  className,
}: {
  variant: Variant;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-border bg-card shadow-sm",
          variant === "mobile" ? "mx-auto aspect-[9/18] w-40" : "aspect-video w-full"
        )}
      >
        {variant !== "mobile" && (
          <div className="flex items-center gap-1.5 border-b border-border px-3 py-2.5">
            <span className="size-2 rounded-full bg-destructive/50" />
            <span className="size-2 rounded-full bg-[oklch(0.75_0.15_80)]" />
            <span className="size-2 rounded-full bg-success/60" />
          </div>
        )}
        <div className="flex h-full flex-col gap-2 p-3">
          {variant === "dashboard" ? (
            <>
              <div className="flex gap-2">
                <WireBlock className="h-14 flex-1" />
                <WireBlock className="h-14 flex-1" />
                <WireBlock className="h-14 flex-1" />
              </div>
              <div className="flex flex-1 gap-2">
                <WireBlock className="w-1/4" />
                <WireBlock className="flex-1" />
              </div>
            </>
          ) : variant === "mobile" ? (
            <>
              <WireBlock className="h-24 w-full" />
              <WireBlock className="h-3 w-2/3" />
              <WireBlock className="h-3 w-1/2" />
              <div className="mt-1 grid grid-cols-2 gap-2">
                <WireBlock className="h-16" />
                <WireBlock className="h-16" />
              </div>
            </>
          ) : (
            <>
              <WireBlock className="h-5 w-1/3" />
              <div className="flex flex-1 gap-2">
                <WireBlock className="flex-1" />
                <WireBlock className="flex-1" />
                <WireBlock className="flex-1" />
              </div>
            </>
          )}
        </div>
      </div>
      <span className="text-center text-xs text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
