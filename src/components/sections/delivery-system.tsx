import { SectionHeading } from "@/components/ui/section-heading";
import { DeliverySignal } from "@/components/ui/delivery-signal";
import { deliveryProcess } from "@/lib/services-data";

/** The Midvoy delivery system, expressed through the Delivery Signal grammar
    used everywhere a sequence of stages needs to read as one system. */
export function DeliverySystem() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How we work"
          title="The Midvoy delivery system"
          description="One process, visible at every stage — from the first architecture decision to the release your team can see land."
          align="left"
          className="mx-0"
        />
        <div className="mt-14">
          <DeliverySignal stages={deliveryProcess} />
        </div>
      </div>
    </section>
  );
}
