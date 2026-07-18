import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function StatusScreen({
  code,
  icon: Icon,
  title,
  description,
  children,
}: {
  code?: string;
  icon?: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-section px-6 py-12">
      <div className="w-full max-w-md text-center">
        {Icon && (
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-6" strokeWidth={1.75} />
          </div>
        )}
        {code && (
          <p className="mt-6 font-heading text-5xl font-semibold tracking-tight text-primary">
            {code}
          </p>
        )}
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
