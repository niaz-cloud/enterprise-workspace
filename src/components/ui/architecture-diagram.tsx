import {
  Globe2,
  ShieldCheck,
  Server,
  Database,
  Cpu,
  ArrowRight,
} from "lucide-react";

const layers = [
  { icon: Globe2, label: "Client Apps", detail: "Web, mobile, admin console" },
  { icon: ShieldCheck, label: "API Gateway", detail: "Auth, rate limiting, WAF" },
  { icon: Cpu, label: "Application Services", detail: "Domain services, workers" },
  { icon: Database, label: "Data Layer", detail: "Primary DB, cache, queue" },
  { icon: Server, label: "Cloud Infrastructure", detail: "Managed, auto-scaled" },
];

export function ArchitectureDiagram() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
        {layers.map((layer, i) => (
          <div key={layer.label} className="flex flex-1 items-center gap-3">
            <div className="flex w-full flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-5 text-center">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <layer.icon className="size-5" strokeWidth={1.75} />
              </div>
              <span className="text-sm font-semibold text-foreground">
                {layer.label}
              </span>
              <span className="text-xs text-muted-foreground">
                {layer.detail}
              </span>
            </div>
            {i < layers.length - 1 && (
              <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground/50 lg:block" />
            )}
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Representative architecture pattern — the actual design is tailored to
        each engagement&apos;s scale and compliance requirements.
      </p>
    </div>
  );
}
