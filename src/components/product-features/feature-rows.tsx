import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

/**
 * Per-row layout, fixed by the design and therefore deliberately NOT editable:
 * exposing these in the CMS would let an editor break the Figma composition.
 * Row copy and imagery come from the CMS and are zipped onto this by index.
 */
type RowLayout = {
  /** Heading colour Figma uses on this row. */
  titleClassName: string;
  /** Figure sits on the right for `false`, on the left for `true`. */
  reversed: boolean;
  /** Column gap Figma sets on this row's container. */
  gapClassName: string;
  /** Vertical padding Figma sets on this row's section. */
  paddingClassName: string;
  /**
   * Figma pins most figure columns to 360px and lets the 371px image bleed
   * 5.5px past the top and bottom; row 3's column is left free to grow.
   */
  clampVisual: boolean;
};

const ROW_LAYOUTS: RowLayout[] = [
  {
    titleClassName: "text-black",
    reversed: false,
    gapClassName: "lg:gap-[66.02px]",
    paddingClassName: "py-[60px] lg:pt-[60px] lg:pb-[80px]",
    clampVisual: true,
  },
  {
    titleClassName: "text-[#0a1b33]",
    reversed: true,
    gapClassName: "lg:gap-[80px]",
    paddingClassName: "py-[60px] lg:py-[80px]",
    clampVisual: true,
  },
  {
    titleClassName: "text-[#0a1b33]",
    reversed: false,
    gapClassName: "lg:gap-[66.02px]",
    paddingClassName: "py-[60px] lg:py-[80px]",
    clampVisual: false,
  },
  {
    titleClassName: "text-[#0a1b33]",
    reversed: true,
    gapClassName: "lg:gap-[80px]",
    paddingClassName: "py-[60px] lg:py-[80px]",
    clampVisual: true,
  },
];

/** Rows beyond the design's four reuse the last layout rather than crashing. */
function layoutFor(index: number): RowLayout {
  return ROW_LAYOUTS[index] ?? ROW_LAYOUTS[ROW_LAYOUTS.length - 1];
}

function RequestDemoLink({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center gap-[6px] rounded-[8px] border border-[#2563eb] py-[11px] pr-[12px] pl-[24px]"
    >
      <span className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#2563eb]">
        {label}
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
  );
}

function FeatureVisual({ src, alt, clamp }: { src: string; alt: string; clamp: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full shrink-0 items-center justify-center lg:w-[520px]",
        clamp && "lg:h-[360px]"
      )}
    >
      <div className="relative aspect-[322.5/371] w-full max-w-[322.5px] shrink-0 overflow-hidden lg:h-[371px] lg:w-[322.5px]">
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 323px, 100vw" className="object-cover" />
      </div>
    </div>
  );
}

export function ProductFeatureRows({ content }: { content?: Content }) {
  const c = landingContent("PF_FEATURE_ROWS", content);
  const featureRows = rows(c, "rows");
  const eyebrow = str(c, "eyebrow");
  const ctaLabel = str(c, "ctaLabel");
  const ctaHref = str(c, "ctaHref", "#");

  return (
    <div className={cn(montserrat.variable)}>
      <section className="flex items-center justify-center bg-white px-6 py-[20px] lg:px-[60px] lg:py-[30px]">
        <h2 className="max-w-[760px] text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.08] font-bold tracking-[-1.4px] text-black sm:text-[44px] lg:text-[52px] lg:leading-[57.2px] lg:tracking-[-2px]">
          {str(c, "headingLine1")}
          <br className="hidden sm:block" /> {str(c, "headingLine2")}
        </h2>
      </section>

      {featureRows.map((row, i) => {
        const layout = layoutFor(i);
        const titleLines = [str(row, "titleLine1"), str(row, "titleLine2")].filter(Boolean);
        return (
          <section
            key={i}
            className={cn("flex items-center justify-center bg-white px-6 lg:px-[60px]", layout.paddingClassName)}
          >
            <div
              className={cn(
                "flex w-full max-w-[1180px] flex-col items-center gap-10 lg:flex-row",
                layout.gapClassName,
                layout.reversed && "lg:flex-row-reverse"
              )}
            >
              <div className="flex w-full min-w-0 flex-col items-start gap-[32px] lg:flex-1">
                <div className="flex w-full flex-col items-start gap-[16px]">
                  <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px] text-[#2563eb]">
                    {eyebrow}
                  </span>
                  <div className="flex w-full flex-col items-start gap-[16px]">
                    <h3
                      className={cn(
                        "font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.1] font-bold tracking-[-1.4px] sm:text-[44px] lg:text-[52px] lg:leading-[57.2px] lg:tracking-[-2px]",
                        layout.titleClassName
                      )}
                    >
                      {titleLines.map((line, lineIndex) => (
                        <span key={lineIndex}>
                          {lineIndex > 0 && <br className="hidden lg:block" />}
                          {lineIndex > 0 ? " " : ""}
                          {line}
                        </span>
                      ))}
                    </h3>
                    <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
                      {str(row, "body")}
                    </p>
                  </div>
                </div>
                <RequestDemoLink label={ctaLabel} href={ctaHref} />
              </div>
              <FeatureVisual src={str(row, "image")} alt={str(row, "alt")} clamp={layout.clampVisual} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
