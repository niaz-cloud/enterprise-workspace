import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { PricingPill } from "./pill";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function PricingHero({ content }: { content?: Content }) {
  const c = landingContent("PRICING_HERO", content);

  return (
    <section className={cn("bg-[#ecf1f7] pt-[120px] pb-[40px] lg:pt-[160px]", montserrat.variable)}>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center gap-6 px-6 lg:px-[60px]">
        <div className="flex flex-col items-center gap-[15px] pb-[10px]">
          <PricingPill label={str(c, "pill")} className="bg-white text-[#2563eb]" />
          <h1 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[40px] leading-[1.05] font-semibold tracking-[-1.6px] text-[#0a1b33] sm:text-[56px] sm:tracking-[-2.6px] lg:text-[72px] lg:leading-[75.6px] lg:tracking-[-3.6px]">
            {str(c, "titleLine1")}
            <br /> {str(c, "titleLine2")}
          </h1>
        </div>
        <p className="max-w-[826px] text-center font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25px] font-medium tracking-[-0.5px] text-[#64748b] lg:text-[20px] lg:leading-[27px]">
          {str(c, "description")}
        </p>
      </div>
    </section>
  );
}
