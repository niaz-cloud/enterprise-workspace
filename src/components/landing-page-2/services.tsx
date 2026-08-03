import Image from "next/image";
import Link from "next/link";

import { LandingEyebrow } from "@/components/landing/eyebrow";
import { montserrat } from "@/components/landing/fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingPage2Services({ content }: { content?: Content }) {
  const c = landingContent("LP2_SERVICES", content);
  /** Figma alternates photo / copy across two rows of four 322.67 × 371px cells. */
  const cells = rows(c, "cells");

  return (
    <section className={cn("relative flow-root bg-white", montserrat.variable)}>
      <div className="relative mx-auto max-w-[1338px] px-6">
        <div className="relative mt-[-23.26%] aspect-[1290/600] overflow-hidden rounded-[10px]">
          <Image src={str(c, "bannerImage")} alt="" fill className="object-cover" priority />
        </div>

        <div className="mx-auto mt-[80px] flex max-w-[1099px] flex-col items-center gap-[24px] text-center">
          <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[28.8px] font-medium text-[#64748b]">
            {str(c, "intro")}
          </p>
          <Link
            href={str(c, "ctaHref", "#")}
            className="inline-flex items-center justify-center rounded-[50px] bg-gradient-to-r from-[#2563eb] to-[#06b6d4] px-[29px] py-[15px] font-[family-name:var(--font-midvoy-button)] text-[15px] leading-[25.5px] font-bold text-white"
          >
            {str(c, "ctaLabel")}
          </Link>
        </div>

        <LandingEyebrow label={str(c, "eyebrow")} bgClassName="bg-white" className="mt-[80px]" />

        <h2 className="mt-[85px] font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[1.08] font-semibold sm:text-[50px] lg:text-[61px] lg:leading-[61px]">
          <span className="text-[#c8d5e1]">{str(c, "headingMuted")}</span>
          <span className="text-[#0a1b33]">{str(c, "headingDark")}</span>
        </h2>

        <div className="mt-[75px] grid grid-cols-1 shadow-[0_0_100px_0_rgba(0,0,0,0.07)] sm:grid-cols-2 lg:grid-cols-4">
          {cells.map((cell, i) =>
            str(cell, "kind") === "image" ? (
              <div key={i} className="relative h-[240px] lg:h-[371px]">
                <Image src={str(cell, "image")} alt="" fill className="object-cover" />
              </div>
            ) : (
              <div key={i} className="flex flex-col gap-[6px] bg-white pt-[45px] pb-[17px] lg:h-[371px]">
                <h3 className="mx-auto w-[242.5px] max-w-full px-[40px] pb-[10px] font-[family-name:var(--font-midvoy-nav)] text-[21px] leading-[25.2px] font-semibold text-[#0a1b33] lg:px-0">
                  {str(cell, "title")}
                </h3>
                <p className="mx-auto w-[242.5px] max-w-full px-[40px] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[24px] font-normal text-[#64748b] lg:px-0">
                  {str(cell, "description")}
                </p>
                <div className="mt-auto h-px w-full bg-[#e6e6e6]" />
                <div className="mx-auto w-[242.5px] max-w-full px-[40px] pt-[9px] lg:px-0">
                  <Link
                    href={str(cell, "href", "#")}
                    className="inline-flex items-center gap-2 font-[family-name:var(--font-midvoy-nav)] text-[13px] leading-[25.5px] font-semibold text-[#0a1b33]"
                  >
                    {str(c, "cardLinkLabel")}
                    <Image
                      src="/brand/services/card-arrow.svg"
                      alt=""
                      width={15}
                      height={15}
                      className="size-[15px] -scale-y-100"
                    />
                  </Link>
                </div>
              </div>
            )
          )}
        </div>

        <div className="flex justify-center pt-[80px] pb-[133px]">
          <Link
            href={str(c, "footerCtaHref", "#")}
            className="flex h-[58px] w-[220px] items-center justify-center gap-2 rounded-[50px] border border-[#e6e6e6] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[25.5px] font-semibold text-[#0a1b33]"
          >
            {str(c, "footerCtaLabel")}
            <Image
              src="/brand/services/view-all-arrow.svg"
              alt=""
              width={15}
              height={15}
              className="size-[15px] -scale-y-100"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
