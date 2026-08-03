import Image from "next/image";
import Link from "next/link";

import { montserrat } from "@/components/landing/fonts";
import { cn } from "@/lib/utils";
import { PricingPill } from "./pill";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function PricingTestimonials({ content }: { content?: Content }) {
  const c = landingContent("PRICING_TESTIMONIALS", content);
  const testimonials = rows(c, "items");
  const quote = str(c, "quote");

  return (
    <section
      className={cn(
        "flex flex-col items-center gap-[30px] bg-gradient-to-b from-[#ecf1f7] to-[#ecf1f7]/0 px-6 py-[80px] lg:px-[60px]",
        montserrat.variable
      )}
    >
      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[40px] lg:gap-[66px]">
        <PricingPill label={str(c, "pill")} className="bg-white text-[#2563eb]" />

        <h2 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[32px] leading-[1.15] font-semibold sm:text-[44px] lg:text-[61px] lg:leading-[61px]">
          <span className="text-[#0a1b33]">{str(c, "headingDark")}</span>
          <span className="text-[#c8d5e1]">{str(c, "headingMuted")}</span>
        </h2>
      </div>

      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[30px] pt-[30px]">
        <div className="grid w-full grid-cols-1 gap-[30px] lg:grid-cols-2">
          {testimonials.map((testimonial, i) => (
            <article
              key={i}
              className="flex min-h-[340px] overflow-hidden rounded-[5px] bg-white"
            >
              <div className="relative hidden w-[220px] shrink-0 sm:block">
                <Image
                  src={str(testimonial, "photo")}
                  alt={str(testimonial, "name")}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>

              <div className="relative flex flex-1 flex-col px-7 py-9 sm:px-10 sm:py-[47px]">
                <div className="relative mb-[16px] size-[42px] opacity-40 sm:absolute sm:top-6 sm:right-6 sm:size-[55px]">
                  <Image src="/brand/testimonials/quote-icon.png" alt="" fill sizes="55px" className="object-contain" />
                </div>

                <blockquote className="border-b border-[#e6e6e6] pb-[16px] font-[family-name:var(--font-midvoy-nav)] text-[19px] leading-[28px] font-semibold text-[#0a1b33] sm:text-[24px] sm:leading-[33.6px]">
                  {quote}
                </blockquote>

                <p className="mt-[16px] font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[19.2px] font-bold text-[#0a1b33]">
                  {str(testimonial, "name")}
                </p>
                <p className="font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[16.8px] font-normal text-[#64748b]">
                  {str(testimonial, "role")}
                </p>
              </div>
            </article>
          ))}
        </div>

        <Link
          href={str(c, "linkHref", "#")}
          className="pt-[13px] pr-[24px] pb-[14px] font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#2563eb]"
        >
          {str(c, "linkLabel")}
        </Link>
      </div>
    </section>
  );
}
