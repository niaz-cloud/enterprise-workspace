import { cn } from "@/lib/utils";

export type LogoVariant = "default" | "large" | "mono";

/**
 * The Midvoy mark — two strokes converging on a midpoint node, with a third
 * stroke continuing upward past it. Reads simultaneously as an abstract "M",
 * a forward-forming "V" (the converging base), and a signal path (the
 * vertical continuing beyond the node) — the same idea the "Delivery Signal"
 * visual system builds on elsewhere (see delivery-signal.tsx): two things
 * meeting at a point, then continuing forward together.
 */
/** The bare mark as an inline SVG — sizes with its own className, no tile. */
export function MarkGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 7L12 16L19 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 16V4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="16" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Symbol-only mark, no wordmark — for tight spaces (favicon-adjacent UI, compact nav). */
export function LogoMark({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: LogoVariant;
}) {
  const isMono = variant === "mono";
  const isLarge = variant === "large";
  return (
    <span
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-lg",
        isMono
          ? "text-current"
          : isLarge
            ? "bg-gradient-to-br from-primary to-brand-secondary text-primary-foreground shadow-sm"
            : "bg-primary text-primary-foreground shadow-sm",
        className
      )}
    >
      <MarkGlyph className="size-4.5" />
    </span>
  );
}

/**
 * Full horizontal lockup — mark + wordmark. "default" is flat cobalt, used
 * everywhere in navigation, admin, and the portal. The cobalt→teal gradient
 * is reserved for "large" — a real hero-scale brand moment, not routine UI.
 * "mono" renders a single-colour (currentColor) mark with no coloured tile,
 * for contexts with no colour system of their own (print, plain-text email
 * headers). The wordmark is one coherent colour at every size — it does not
 * split "Mid"/"voy" by hue.
 */
export function Logo({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: LogoVariant;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark variant={variant} />
      <span className="font-heading text-[1.05rem] font-semibold tracking-tight text-foreground">
        Midvoy
      </span>
    </span>
  );
}
