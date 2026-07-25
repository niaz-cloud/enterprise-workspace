import { UserRound } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";

const roles = [
  "Chief Executive Officer",
  "VP of Engineering",
  "Head of Delivery",
  "Head of Client Success",
];

export function Leadership() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Leadership Team"
          title="The people accountable for delivery"
          description="Full profiles are being finalized — reach out and we'll introduce you to the leads directly on a discovery call."
        />

        <div className="mt-14 grid grid-cols-2 gap-5 sm:grid-cols-4">
          {roles.map((role) => (
            <div
              key={role}
              className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 p-6 text-center"
            >
              <div className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <UserRound className="size-7" strokeWidth={1.5} />
              </div>
              <p className="mt-4 text-sm font-medium text-foreground/80">
                {role}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Profile coming soon
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
