import { cn } from "@/lib/utils";
import { montserrat, urbanist } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingPage2Hero({ content }: { content?: Content }) {
  const c = landingContent("LP2_HERO", content);

  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-[#0a1b33] to-[#2563eb]",
        montserrat.variable,
        urbanist.variable
      )}
    >
      <div className="mx-auto max-w-[1338px] px-6">
        <div className="grid grid-cols-1 gap-10 pt-[98px] pb-[87px] lg:grid-cols-2 lg:gap-0">
          <div className="flex flex-col items-start">
            <p className="pb-[10.59px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[21.6px] font-normal text-white">
              {str(c, "eyebrow")}
            </p>
            <h1 className="pb-[10px] font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.1] font-semibold text-white sm:text-[52px] lg:text-[79px] lg:leading-[81.37px]">
              {str(c, "titleLine1")}
              <br />
              {str(c, "titleLine2")}
            </h1>
          </div>

          <div className="flex flex-col items-start gap-6 lg:pt-[41.9px] lg:pl-[120px]">
            <p className="font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[28.8px] font-medium text-white">
              {str(c, "description")}
            </p>
          </div>
        </div>

        <div aria-hidden className="pb-[23.26%]" />
      </div>
    </section>
  );
}
