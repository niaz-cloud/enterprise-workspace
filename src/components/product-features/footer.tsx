import Image from "next/image";
import Link from "next/link";

import { montserrat } from "@/components/landing/fonts";
import { cn } from "@/lib/utils";
import { num, rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ProductFeaturesFooter({
  content,
  variant = "default",
}: {
  content?: Content;
  variant?: "default" | "blog";
}) {
  const c = landingContent("PF_FOOTER", content);
  const offices = rows(c, "offices");
  const resourcesLinks = rows(c, "resourcesLinks");
  const companyLinks = rows(c, "companyLinks");
  const legalLinks = rows(c, "legalLinks");
  // Clamped so a stray value in the editor cannot blow the row out.
  const badges = Array.from({ length: Math.min(12, Math.max(0, num(str(c, "badgeCount", "3")))) });
  const isBlog = variant === "blog";

  return (
    <footer className={cn("bg-white", montserrat.variable)}>
      <div
        className={cn(
          "mx-auto px-6 pb-[20px]",
          isBlog ? "max-w-[928px] pt-[20px]" : "max-w-[1236px] pt-[60px]"
        )}
      >
        <div
          className={cn(
            "grid grid-cols-1",
            isBlog
              ? "gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.9fr)_auto] lg:gap-10"
              : "gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]"
          )}
        >
          <div className={cn("flex flex-col items-start", isBlog ? "gap-[14px]" : "gap-[24px]")}>
            <Image
              src={str(c, "logo")}
              alt={str(c, "logoAlt")}
              width={219}
              height={31}
              className={cn("w-auto", isBlog ? "h-[16px]" : "h-[31px]")}
            />
            <div className={cn("flex flex-col", isBlog ? "gap-[10px]" : "gap-[16px]")}>
              {offices.map((office, i) => (
                <div key={i} className="flex flex-col">
                  <p className={cn("font-[family-name:var(--font-midvoy-nav)] font-bold tracking-[-0.02em] text-[#0a1b33]", isBlog ? "text-[11px] leading-[16px]" : "text-[16px] leading-[25.2px]")}>
                    {str(office, "name")}
                  </p>
                  {str(office, "addressLines").split("\n").map((line, lineIndex) => (
                    <p
                      key={lineIndex}
                      className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.02em] text-[#0a1b33]", isBlog ? "text-[10px] leading-[15px]" : "text-[16px] leading-[25.2px]")}
                    >
                      {line}
                    </p>
                  ))}
                  <p className={cn("font-[family-name:var(--font-midvoy-nav)] font-normal tracking-[-0.02em] text-[#64748b]", isBlog ? "text-[10px] leading-[15px]" : "text-[16px] leading-[25.2px]")}>
                    {str(office, "phone")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className={cn("flex", isBlog ? "gap-10" : "gap-16")}>
            <div className="flex flex-col gap-[10px]">
              <p className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.02em] text-[#0a1b33]", isBlog ? "text-[11px] leading-[16px]" : "text-[18px] leading-[24.3px]")}>
                {str(c, "resourcesTitle")}
              </p>
              {resourcesLinks.map((link, i) => (
                <Link
                  key={i}
                  href={str(link, "href", "#")}
                  className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.03em] text-[#64748b]", isBlog ? "text-[10px] leading-[15px]" : "text-[16px] leading-[21.6px]")}
                >
                  {str(link, "label")}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-[10px]">
              <p className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.02em] text-[#0a1b33]", isBlog ? "text-[11px] leading-[16px]" : "text-[18px] leading-[24.3px]")}>
                {str(c, "companyTitle")}
              </p>
              {companyLinks.map((link, i) => (
                <Link
                  key={i}
                  href={str(link, "href", "#")}
                  className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.03em] text-[#64748b]", isBlog ? "text-[10px] leading-[15px]" : "text-[16px] leading-[21.6px]")}
                >
                  {str(link, "label")}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-[15px]">
            {badges.map((_, i) => (
              <Image
                key={i}
                src={str(c, "badgeImage")}
                alt={str(c, "badgeAlt")}
                width={88}
                height={88}
                className={cn("shrink-0", isBlog ? "size-[68px]" : "size-[88px]")}
              />
            ))}
          </div>
        </div>

        <div className={cn("flex flex-col items-center justify-between gap-4 py-[10px] sm:flex-row", isBlog ? "mt-[38px]" : "mt-[80px]")}>
          <p className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.04em] text-[#64748b]", isBlog ? "text-[10px] leading-[14px]" : "text-[14px] leading-[18.2px]")}>
            {str(c, "copyright")}
          </p>
          <div className="flex items-center gap-[12px]">
            {legalLinks.map((link, i) => (
              <Link
                key={i}
                href={str(link, "href", "#")}
                className={cn("font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.04em] text-[#64748b]", isBlog ? "text-[10px] leading-[14px]" : "text-[14px] leading-[18.2px]")}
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
