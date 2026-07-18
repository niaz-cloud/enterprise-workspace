import { Wrench } from "lucide-react";

export function MaintenanceScreen({ companyName }: { companyName: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-section px-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Wrench className="size-7" strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 font-heading text-2xl font-semibold text-foreground">We’ll be right back</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {companyName} is undergoing scheduled maintenance. Please check back shortly.
      </p>
    </div>
  );
}
