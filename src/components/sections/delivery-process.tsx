import { SectionHeading } from "@/components/ui/section-heading";
import { ProcessSteps } from "@/components/ui/process-steps";
import { deliveryProcess } from "@/lib/services-data";

export function DeliveryProcess() {
  return (
    <section className="border-t border-border bg-section py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Process"
          title="Every service above runs through the same four phases"
          description="One consistent delivery process, regardless of which service you engage us for — so switching or combining services never means starting over."
        />

        <div className="mt-14">
          <ProcessSteps steps={deliveryProcess} />
        </div>
      </div>
    </section>
  );
}
