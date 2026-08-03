import Image from "next/image";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function FeaturesCta({ content }: { content?: Content }) {
  const c = landingContent("FEATURES_CTA", content);

  return (
    <section
      className={cn(
        "flex flex-col items-center justify-center bg-white px-6 py-[60px] lg:px-[60px] lg:py-[80px]",
        montserrat.variable
      )}
    >
      <div className="relative w-full max-w-[1180px] overflow-hidden rounded-[16px] px-6 py-[40px] lg:px-[80px] lg:py-[60px]">
        <Image
          src="/brand/features/cta-background.png"
          alt=""
          fill
          sizes="(min-width: 1240px) 1180px, 100vw"
          className="object-cover"
        />

        <div className="relative flex w-full flex-col items-start gap-10 lg:flex-row lg:items-center lg:gap-[187.58px]">
          <div className="flex w-full min-w-0 flex-col items-start gap-[16px] lg:flex-1">
            <h2 className="font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.1] font-semibold tracking-[-1.4px] text-[#f8fafc] sm:text-[44px] lg:text-[52px] lg:leading-[57.2px] lg:tracking-[-2px]">
              {str(c, "titleLine1")}
              <br className="hidden lg:block" /> {str(c, "titleLine2")}
              <br className="hidden lg:block" /> {str(c, "titleLine3")}
            </h2>
            <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-normal tracking-[-0.3px] text-[#ecf1f7]">
              {str(c, "descriptionLine1")}
              <br className="hidden lg:block" /> {str(c, "descriptionLine2")}
              <br className="hidden lg:block" /> {str(c, "descriptionLine3")}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start">
            <a
              href={str(c, "ctaHref", "#")}
              className="inline-flex items-center justify-center gap-[6px] rounded-[8px] bg-gradient-to-r from-[#2563eb] to-[#06b6d4] py-[11px] pr-[12px] pl-[24px]"
            >
              <span className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-white">
                {str(c, "ctaLabel")}
              </span>
              <span className="flex h-[27px] w-[34px] items-center justify-center overflow-hidden">
                <Image
                  src="/brand/features/link-arrow-light.svg"
                  alt=""
                  width={15}
                  height={15}
                  className="h-[15.19px] w-[15.19px]"
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
