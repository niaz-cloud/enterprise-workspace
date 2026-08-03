import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ContactHelpCards({ content }: { content?: Content }) {
  const c = landingContent("CONTACT_HELP", content);
  const cards = rows(c, "cards");
  return (
    <section
      className={cn(
        "flex flex-col items-center gap-[55px] bg-gradient-to-b from-[#f3f7fb] to-[#f3f7fb]/0 px-6 pt-[110px] pb-[80px] lg:px-[60px]",
        montserrat.variable
      )}
    >
      <div className="flex flex-col items-center gap-[24px] pt-[50px] text-center">
        <h2 className="font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.05] font-semibold tracking-[-1.2px] text-[#0a1b33] sm:text-[48px] lg:text-[60px] lg:leading-[60px] lg:tracking-[-2px]">
          {str(c, "title")}
        </h2>
        <p className="max-w-[590px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
          {str(c, "description")}
        </p>
      </div>

      <div className="grid w-full max-w-[1180px] grid-cols-1 gap-[32px] lg:grid-cols-2">
        {cards.map((card, index) => (
          <div key={str(card, "title")} className="flex flex-col items-start gap-[32px] rounded-[16px] bg-white p-6 sm:p-10">
            <div className="flex flex-col items-start gap-[16px]">
              <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#2563eb]">
                <Image src={str(card, "icon")} alt="" width={index === 0 ? 30 : 32.5} height={index === 0 ? 35 : 32.5} />
              </span>
              <h3 className="font-[family-name:var(--font-midvoy-nav)] text-[32px] leading-[38px] font-semibold tracking-[-1.5px] text-[#0a1b33] sm:text-[38px]">
                {str(card, "title")}
              </h3>
              <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-normal tracking-[-0.3px] text-[#64748b]">
                {str(card, "body")}
              </p>
            </div>
            <Link
              href={str(card, "href")}
              className="inline-flex items-center justify-center gap-[6px] rounded-[8px] border border-[#2563eb] py-[11px] pr-[12px] pl-[24px]"
            >
              <span className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#2563eb]">
                {str(card, "cta")}
              </span>
              <span className="flex h-[27px] w-[34px] items-center justify-center overflow-hidden">
                <Image
                  src="/brand/external-link-arrow.svg"
                  alt=""
                  width={15}
                  height={15}
                  className="h-[15.19px] w-[15.19px]"
                />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
