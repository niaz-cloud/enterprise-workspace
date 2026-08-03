import Image from "next/image";
import Link from "next/link";

import { LandingEyebrow } from "./eyebrow";
import { montserrat } from "./fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingServices({ content }: { content?: Content }) {
  const c = landingContent("LANDING_SERVICES", content);
  const description = str(c, "cardDescription");
  /** Figma alternates photo / copy across two rows of four 322.67 × 371px cells. */
  const cells = rows(c, "cells");

  return (
    <section className={cn("relative flow-root bg-white", montserrat.variable)}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[420px] lg:h-[600px]">
        <Image
          src="/brand/services-dot-pattern.png"
          alt=""
          fill
          className="object-cover object-top"
        />
      </div>

      <div className="relative mx-auto max-w-[1338px] px-6">
        {/* Pulled up so the banner straddles the hero/services boundary: it rises
            by half its own height (300 / 1290 of the content width). */}
        <div className="relative mt-[-23.26%] aspect-[1290/600] overflow-hidden rounded-[10px]">
          <Image
            src={str(c, "bannerImage")}
            alt=""
            fill
            className="object-cover"
            priority
          />
        </div>

        <LandingEyebrow label={str(c, "eyebrow")} bgClassName="bg-white" className="mt-[150px]" />

        <h2 className="mt-[85px] font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[1.08] font-semibold sm:text-[50px] lg:text-[61px] lg:leading-[61px]">
          <span className="text-[#0a1b33]">{str(c, "headingDark1")}</span>
          <span className="text-[#c8d5e1]">{str(c, "headingMuted1")}</span>
          <br />
          <span className="text-[#c8d5e1]">{str(c, "headingMuted2")}</span>
          <span className="text-[#0a1b33]">{str(c, "headingDark2")}</span>
        </h2>

        <div className="mt-[75px] grid grid-cols-1 shadow-[0_0_100px_0_rgba(0,0,0,0.07)] sm:grid-cols-2 lg:grid-cols-4">
          {cells.map((cell, i) =>
            str(cell, "kind") === "image" ? (
              <div key={i} className="relative h-[240px] lg:h-[371px]">
                <Image src={str(cell, "image")} alt="" fill className="object-cover" />
              </div>
            ) : (
              <div
                key={i}
                className="flex flex-col gap-[6px] bg-white pt-[45px] pb-[17px] lg:h-[371px]"
              >
                <h3 className="mx-auto w-[242.5px] max-w-full px-[40px] pb-[10px] font-[family-name:var(--font-midvoy-nav)] text-[21px] leading-[25.2px] font-semibold text-[#0a1b33] lg:px-0">
                  {str(cell, "title")}
                </h3>
                <p className="mx-auto w-[242.5px] max-w-full px-[40px] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[24px] font-normal text-[#64748b] lg:px-0">
                  {description}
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
            href={str(c, "ctaHref", "#")}
            className="flex h-[58px] w-[220px] items-center justify-center gap-2 rounded-[50px] border border-[#e6e6e6] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[25.5px] font-semibold text-[#0a1b33]"
          >
            {str(c, "ctaLabel")}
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
