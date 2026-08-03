import Image from "next/image";
import Link from "next/link";

import { montserrat } from "./fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingFooter({ content }: { content?: Content }) {
  const c = landingContent("LANDING_FOOTER", content);
  const productLinks = rows(c, "productLinks");
  const resourcesLinks = rows(c, "resourcesLinks");
  const companyLinks = rows(c, "companyLinks");
  const legalLinks = rows(c, "legalLinks");
  return (
    <footer className={cn("bg-white", montserrat.variable)}>
      <div className="mx-auto max-w-[1228px] px-6 pt-[60px] pb-[20px]">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)]">
          <div className="flex flex-col items-start gap-[10px]">
            <Image
              src={str(c, "logo")}
              alt={str(c, "logoAlt")}
              width={219}
              height={31}
              className="h-[31px] w-auto"
            />
            <p className="mt-[10px] max-w-[300px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-normal tracking-[-0.3px] text-[#64748b]">
              {str(c, "tagline")}
            </p>
          </div>

          <div className="flex flex-col gap-10 sm:flex-row sm:gap-8">
            <div className="flex flex-col gap-[8px]">
              {productLinks.map((link) => (
                <Link
                  key={str(link, "label")}
                  href={str(link, "href")}
                  className="font-[family-name:var(--font-midvoy-nav)] text-[28px] leading-[1.3] font-medium tracking-[-1.4px] text-[#0a1b33] sm:text-[38px]"
                >
                  {str(link, "label")}
                </Link>
              ))}
            </div>

            <div className="flex gap-10">
              <div className="flex flex-col gap-[10px]">
                <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[24.3px] font-medium tracking-[-0.36px] text-[#0a1b33]">
                  {str(c, "resourcesTitle")}
                </p>
                {resourcesLinks.map((link) => (
                  <Link
                    key={str(link, "label")}
                    href={str(link, "href")}
                    className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#64748b]"
                  >
                    {str(link, "label")}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-[10px]">
                <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[24.3px] font-medium tracking-[-0.36px] text-[#0a1b33]">
                  {str(c, "companyTitle")}
                </p>
                {companyLinks.map((link) => (
                  <Link
                    key={str(link, "label")}
                    href={str(link, "href")}
                    className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#64748b]"
                  >
                    {str(link, "label")}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-[80px] flex flex-col items-center justify-between gap-4 py-[10px] sm:flex-row">
          <p className="font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[18.2px] font-medium tracking-[-0.56px] text-[#64748b]">
            {str(c, "copyright")}
          </p>
          <div className="flex items-center gap-[12px]">
            {legalLinks.map((link) => (
              <Link
                key={str(link, "label")}
                href={str(link, "href")}
                className="font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[18.2px] font-medium tracking-[-0.56px] text-[#64748b]"
              >
                {str(link, "label")}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
