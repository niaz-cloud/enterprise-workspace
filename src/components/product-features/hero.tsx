import { Fragment } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ProductFeaturesHero({ content }: { content?: Content }) {
  const c = landingContent("PF_HERO", content);
  /** Each newline inside a paragraph is a forced line break in the design. */
  const paragraphs = rows(c, "paragraphs");

  return (
    <section className={cn("flex flex-col items-center gap-[26px] bg-white pt-[100px] pb-[80px] lg:pt-[179px]", montserrat.variable)}>
      <div className="mx-auto flex w-full max-w-[1290px] flex-col items-center gap-10 px-6 lg:px-0">
        <h1 className="max-w-[908px] text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.1] font-bold tracking-[-1.4px] text-[#0a1b33] sm:text-[52px] lg:text-[72px] lg:leading-[75.6px] lg:tracking-[-3.6px]">
          {str(c, "title")}
        </h1>

        <p className="max-w-[908px] text-center font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[24px] font-medium tracking-[-0.3px] text-[#64748b] lg:text-[20px] lg:leading-[27px]">
          {str(c, "intro")}
        </p>

        <div className="relative aspect-[1290/600] w-full overflow-hidden">
          <Image
            src={str(c, "heroImage")}
            alt={str(c, "heroAlt")}
            fill
            sizes="(min-width: 1290px) 1290px, 100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="flex w-full flex-col items-start gap-[16px]">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px] text-[#2563eb]">
            {str(c, "eyebrow")}
          </span>

          <div className="flex w-full flex-col items-start gap-[16px]">
            <h2 className="font-[family-name:var(--font-midvoy-nav)] text-[32px] leading-[1.1] font-bold tracking-[-1.2px] text-[#0a1b33] sm:text-[44px] lg:text-[52px] lg:leading-[57.2px] lg:tracking-[-2px]">
              {str(c, "sectionTitle")}
            </h2>
            <div className="flex flex-col gap-[25.2px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
              {paragraphs.map((paragraph, i) => (
                <p key={i}>
                  {str(paragraph, "text")
                    .split("\n")
                    .map((line, lineIndex) => (
                      <Fragment key={lineIndex}>
                        {lineIndex > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
