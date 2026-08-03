import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function PricingSupportCta({ content }: { content?: Content }) {
  const c = landingContent("PRICING_SUPPORT_CTA", content);

  return (
    <section className={cn("flex flex-col items-center bg-white px-6 pb-[60px] lg:px-[60px] lg:pb-[80px]", montserrat.variable)}>
      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[32px] rounded-[16px] bg-[#f1f5f9] px-6 py-[60px] lg:px-[60px] lg:pt-[79px] lg:pb-[80px]">
        <h2 className="max-w-[742px] text-center font-[family-name:var(--font-midvoy-nav)] text-[26px] leading-[1.2] font-medium tracking-[-0.9px] text-[#02015a] lg:text-[32px] lg:leading-[38.4px] lg:tracking-[-1.2px]">
          {str(c, "title")}
        </h2>

        <Link
          href={str(c, "ctaHref", "#")}
          className="inline-flex items-center justify-center gap-[6px] rounded-[8px] py-[11px] pr-[12px] pl-[24px]"
          style={{ backgroundImage: "linear-gradient(163deg, #2563eb 0%, #06b6d4 100%)" }}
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
        </Link>
      </div>
    </section>
  );
}
