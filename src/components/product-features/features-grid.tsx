import Image from "next/image";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { num, rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ProductFeaturesGrid({ content }: { content?: Content }) {
  const c = landingContent("PF_FEATURES_GRID", content);
  const cards = rows(c, "cards");
  const titleLine2 = str(c, "titleLine2");

  return (
    <section
      className={cn(
        "flex flex-col items-center justify-center px-6 py-[60px] lg:px-[60px] lg:py-[80px]",
        montserrat.variable
      )}
    >
      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[39.99px]">
        <div className="flex flex-col items-center gap-[40px] lg:gap-[33px]">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px] text-[#2563eb]">
            {str(c, "eyebrow")}
          </span>
          <h2 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.05] font-bold tracking-[-1.2px] text-[#0a1b33] sm:text-[48px] lg:text-[60px] lg:leading-[60px] lg:tracking-[-2px]">
            {str(c, "titleLine1")}
            {titleLine2 ? (
              <>
                <br className="hidden lg:block" /> {titleLine2}
              </>
            ) : null}
          </h2>
        </div>

        <div className="grid w-full grid-cols-1 gap-[24px] sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => {
            // Each glyph is exported at the exact size Figma insets it to inside
            // the 40px icon slot, so it renders at its intrinsic size rather
            // than stretched.
            const width = num(str(card, "width", "32.5")) || 32.5;
            const height = num(str(card, "height", "32.5")) || 32.5;
            return (
              <div
                key={i}
                className="flex flex-col items-center gap-[16px] rounded-[12px] bg-white px-[20px] py-[40px]"
              >
                <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#2563eb]">
                  <Image
                    src={str(card, "icon")}
                    alt=""
                    width={Math.round(width)}
                    height={Math.round(height)}
                    style={{ width: `${width}px`, height: `${height}px` }}
                  />
                </span>
                <p className="text-center font-[family-name:var(--font-midvoy-nav)] text-[20px] leading-[27px] font-semibold tracking-[-0.7px] text-[#0a1b33]">
                  {str(card, "title")}
                </p>
                <p className="w-full text-center font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
                  {str(card, "body")}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
