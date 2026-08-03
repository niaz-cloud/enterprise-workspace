import Image from "next/image";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { PricingPill } from "./pill";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function PricingFaq({ content }: { content?: Content }) {
  const c = landingContent("PRICING_FAQ", content);
  const items = rows(c, "items");

  return (
    <section className={cn("flex flex-col items-center bg-white px-6 py-[60px] lg:px-[60px] lg:py-[80px]", montserrat.variable)}>
      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[33px]">
        <div className="flex flex-col items-center gap-[16px]">
          <PricingPill label={str(c, "pill")} className="bg-[#e2e8f0] text-[#2563eb]" />
          <h2 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.05] font-semibold tracking-[-1.2px] text-[#0a1b33] sm:text-[48px] lg:text-[60px] lg:leading-[60px] lg:tracking-[-2px]">
            {str(c, "title")}
          </h2>
        </div>

        <AccordionPrimitive.Root
          defaultValue={[0]}
          className="flex w-full flex-col items-stretch gap-0 rounded-[16px] bg-white lg:mx-auto lg:max-w-[779px]"
        >
          {items.map((item, index) => (
            <AccordionPrimitive.Item
              key={index}
              value={index}
              className="group not-last:border-b not-last:border-[#e6e6e6]"
            >
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="flex w-full items-center justify-between gap-4 rounded-[10px] p-[20px] text-left group-data-open:bg-[#f1f5f9]">
                  <span className="font-[family-name:var(--font-midvoy-nav)] text-[20px] leading-[27px] font-medium tracking-[-0.6px] text-[#0a1b33]">
                    {str(item, "question")}
                  </span>
                  <span className="flex size-[24px] shrink-0 items-center justify-center opacity-50 group-data-open:opacity-100">
                    <Image
                      src="/brand/pricing/chevron.svg"
                      alt=""
                      width={17}
                      height={10}
                      className="transition-transform duration-200 group-data-open:rotate-180"
                    />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Panel className="overflow-hidden bg-[#f1f5f9] data-open:animate-accordion-down data-closed:animate-accordion-up">
                <div className="px-[20px] pt-0 pb-[30px]">
                  <p className="max-w-[700px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
                    {str(item, "answer")}
                  </p>
                </div>
              </AccordionPrimitive.Panel>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}
