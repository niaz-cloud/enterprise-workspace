import Image from "next/image";
import Link from "next/link";

import { LandingEyebrow } from "@/components/landing/eyebrow";
import { montserrat } from "@/components/landing/fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingPage2Testimonials({ content }: { content?: Content }) {
  const c = landingContent("LP2_TESTIMONIALS", content);
  const testimonials = rows(c, "items");

  return (
    <section className={cn("relative overflow-hidden bg-[#f8f8f8]", montserrat.variable)}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[300px] lg:h-[380px]">
        <Image src="/brand/testimonials/dot-pattern.png" alt="" fill className="object-cover object-top" />
      </div>

      <div className="relative mx-auto max-w-[1338px] px-6 pt-[150px] pb-[100px]">
        <LandingEyebrow label={str(c, "eyebrow")} bgClassName="bg-[#f8f8f8]" />

        <h2 className="mt-[72px] font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[1.08] font-semibold sm:text-[50px] lg:text-[61px] lg:leading-[61px]">
          <span className="text-[#0a1b33]">{str(c, "headingDark")}</span>
          <br />
          <span className="text-[#c8d5e1]">{str(c, "headingMuted")}</span>
        </h2>

        <div className="relative mt-[72px]">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden items-center justify-center lg:flex">
            <div className="relative h-[575px] w-full max-w-[1142px]">
              <Image src={str(c, "worldMapImage")} alt="" fill className="object-contain" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-[38px] lg:grid-cols-2">
            {testimonials.map((t, i) => (
              <div key={i} className="flex flex-col overflow-hidden rounded-[5px] bg-white sm:flex-row">
                <div className="relative h-[220px] w-full shrink-0 sm:h-[340px] sm:w-[220px]">
                  <Image src={str(t, "photo")} alt={str(t, "name")} fill className="object-cover" />
                </div>
                <div className="relative flex flex-1 flex-col gap-4 px-6 py-8 sm:px-10 sm:py-[47px]">
                  <div className="absolute top-4 right-6 size-[55px] overflow-hidden rounded-full sm:top-[27px] sm:right-10">
                    <Image src={str(c, "avatarBadgeImage")} alt="" fill className="object-cover" />
                  </div>
                  <div className="flex flex-col gap-[10px] border-b border-[#e6e6e6] pb-6">
                    <p className="max-w-[280px] font-[family-name:var(--font-midvoy-nav)] text-[19px] leading-[1.5] font-semibold text-[#0a1b33] sm:text-[20px]">
                      {str(t, "title")}
                    </p>
                    <p className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[1.6] font-normal text-[#64748b] sm:text-[18px]">
                      &ldquo;{str(t, "quote")}&rdquo;
                    </p>
                  </div>
                  <div>
                    <p className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[19.2px] font-bold text-[#0a1b33]">
                      {str(t, "name")}
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[16.8px] font-medium text-[#64748b]">
                      {str(t, "role")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[72px] flex flex-col items-center justify-between gap-6 border-t border-[#e6e6e6] pt-[48px] sm:flex-row">
          <Link
            href={str(c, "ctaHref", "#")}
            className="flex h-[58px] w-[189px] items-center justify-center gap-2 rounded-[50px] border border-[#e6e6e6] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[25.5px] font-semibold text-[#0a1b33]"
          >
            {str(c, "ctaLabel")}
            <Image
              src="/brand/testimonials/reviews-arrow.svg"
              alt=""
              width={15}
              height={15}
              className="size-[15px] -scale-y-100"
            />
          </Link>
          <p className="font-[family-name:var(--font-midvoy-nav)] text-[20px] leading-[32px] font-semibold">
            <span className="text-[#0a1b33]">{str(c, "footnotePre")}</span>
            <span className="text-[#2563eb]">{str(c, "footnoteHighlight")}</span>
            <span className="text-[#0a1b33]">{str(c, "footnotePost")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
