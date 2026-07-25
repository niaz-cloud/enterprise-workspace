import { SectionHeading } from "@/components/ui/section-heading";
import { IndustryCard } from "@/components/sections/industry-card";
import { industries } from "@/lib/industries-data";

export function IndustriesGrid() {
  return (
    <section id="industries-grid" className="scroll-mt-20 bg-background py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Industries We Serve"
          title="Twenty industries, one delivery standard"
          description="Every card below links to a full breakdown of the challenges, technologies, and compliance considerations specific to that sector."
        />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <IndustryCard key={industry.slug} industry={industry} />
          ))}
        </div>
      </div>
    </section>
  );
}
