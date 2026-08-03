import Image from "next/image";

import { LandingEyebrow } from "./eyebrow";
import { montserrat, urbanist } from "./fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingAbout({ content }: { content?: Content }) {
  const c = landingContent("LANDING_ABOUT", content);
  const cardDescription = str(c, "cardDescription");
  const cards = rows(c, "cards");

  return (
    <section
      className={cn(
        "relative overflow-hidden bg-[#f8f8f8]",
        montserrat.variable,
        urbanist.variable
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[280px] lg:h-[340px]">
        <Image src="/brand/about/dot-pattern.png" alt="" fill className="object-cover object-top" />
      </div>

      <div className="relative mx-auto max-w-[1338px] px-6 pt-[150px] pb-[167px]">
        <LandingEyebrow label={str(c, "eyebrow")} bgClassName="bg-[#f8f8f8]" />

        <div className="mt-[80px] grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-[12px]">
          <div className="flex flex-col items-start">
            <h2 className="font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[1.1] font-semibold sm:text-[50px] lg:text-[61px] lg:leading-[61px]">
              <span className="text-[#c8d5e1]">{str(c, "headingMuted")}</span>{" "}
              <span className="text-[#0a1b33]">{str(c, "headingDark1")}</span>
              <br />
              <span className="text-[#0a1b33]">{str(c, "headingDark2")}</span>
              <br />
              <span className="text-[#0a1b33]">{str(c, "headingDark3")}</span>
            </h2>

            <div className="mt-[58px] flex max-w-[550px] items-start gap-[15px]">
              <div className="relative size-[69px] shrink-0 overflow-hidden rounded-[34.5px]">
                <Image src={str(c, "personImage")} alt={str(c, "personImageAlt")} fill className="object-cover" />
              </div>
              <div className="pt-[19px]">
                <p className="font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[15px] font-extrabold text-[#0a1b33]">
                  {str(c, "personName")}
                </p>
                <p className="mt-[10px] font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[16.8px] font-medium text-[#2563eb]">
                  {str(c, "personRole")}
                </p>
              </div>
            </div>

            <h3 className="mt-[33px] max-w-[335px] font-[family-name:var(--font-midvoy-button)] text-[26px] leading-[33.28px] font-semibold text-[#0a1b33]">
              {str(c, "quote")}
            </h3>

            <div className="relative mt-[10px] h-[55px] w-[131px]">
              <Image
                src={str(c, "signatureImage")}
                alt=""
                fill
                className="object-contain object-left"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[30px]">
            {cards.map((card, i) => (
              <div
                key={i}
                className="relative overflow-hidden rounded-[5px] border-t-[3px] border-[#2563eb] bg-white px-8 py-10 sm:px-[85px] sm:py-[63px]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 bottom-[-30px] font-[family-name:var(--font-midvoy-button)] text-[100px] leading-[120px] font-black text-transparent select-none sm:text-[138px]"
                  style={{ WebkitTextStroke: "1px #e6e6e6" }}
                >
                  {str(card, "number")}
                </span>
                <div className="relative flex items-start gap-[18px]">
                  <div className="relative size-12 shrink-0">
                    <Image src={str(card, "icon")} alt="" fill className="object-contain object-bottom" />
                  </div>
                  <div className="pt-[6px]">
                    <h4 className="font-[family-name:var(--font-midvoy-nav)] text-[26px] leading-[31.2px] font-semibold text-[#0a1b33]">
                      {str(card, "title")}
                    </h4>
                    <p className="mt-[9px] font-[family-name:var(--font-midvoy-nav)] text-[15px] leading-[24px] font-medium text-[#64748b]">
                      {cardDescription}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
