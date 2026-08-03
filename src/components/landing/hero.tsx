import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";
import { montserrat, urbanist } from "./fonts";

export function LandingHero({ content }: { content?: Content }) {
  const c = landingContent("LANDING_HERO", content);

  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-[#0a1b33] to-[#2563eb]",
        montserrat.variable,
        urbanist.variable
      )}
    >
      <div className="mx-auto max-w-[1338px] px-6">
        <div className="grid grid-cols-1 gap-10 pt-[98px] pb-[87px] lg:grid-cols-2 lg:gap-0">
          <div className="flex flex-col items-start">
            <p className="pb-[10.59px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[21.6px] font-normal text-white">
              {str(c, "eyebrow")}
            </p>
            {/* Figma sets this 736px-wide heading in a 645px column — it deliberately
                overflows into the gutter, so it must not wrap past its two lines. */}
            <h1 className="pb-[10px] font-[family-name:var(--font-midvoy-nav)] text-[44px] leading-[1.05] font-semibold text-white sm:text-[60px] lg:text-[79px] lg:leading-[81.37px] lg:whitespace-nowrap">
              {str(c, "titleLine1")}
              <br />
              {str(c, "titleLine2")}
            </h1>
          </div>

          <div className="flex flex-col items-start gap-6 lg:pt-[41.9px] lg:pl-[120px]">
            <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[28.8px] font-medium text-white">
              {str(c, "descriptionLine1")}
              <br className="hidden lg:block" />
              {str(c, "descriptionLine2")}
            </p>
            <Link
              href={str(c, "ctaHref", "#")}
              className="flex items-center gap-3 rounded-[50px] bg-gradient-to-r from-[#2563eb] to-[#06b6d4] py-[15px] pr-[49px] pl-[29px]"
            >
              <span className="font-[family-name:var(--font-midvoy-button)] text-[15px] leading-[25.5px] font-bold text-white">
                {str(c, "ctaLabel")}
              </span>
              <Image
                src="/brand/hero-button-arrow.svg"
                alt=""
                width={15}
                height={15}
                className="size-[15px]"
              />
            </Link>
          </div>
        </div>

        {/* Reserves the band of gradient that the services banner overlaps into.
            300 / 1290 = 23.26% of the content width — i.e. half the banner's height. */}
        <div aria-hidden className="pb-[23.26%]" />
      </div>
    </section>
  );
}
