import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function FeaturesHero({ content }: { content?: Content }) {
  const c = landingContent("FEATURES_HERO", content);

  return (
    <section className={cn("bg-white", montserrat.variable)}>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center gap-6 px-6 pt-[120px] pb-[80px] lg:px-[60px] lg:pt-[200px]">
        <div className="flex w-full flex-col items-center pb-[10px]">
          <h1 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[40px] leading-[1.05] font-bold tracking-[-1.6px] text-[#0a1b33] sm:text-[56px] sm:tracking-[-2.6px] lg:text-[72px] lg:leading-[75.6px] lg:tracking-[-3.6px]">
            {str(c, "titleLine1")}
            <br className="hidden lg:block" /> {str(c, "titleLine2")}
          </h1>
        </div>
        <p className="max-w-[606px] text-center font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25px] font-medium tracking-[-0.5px] text-[#64748b] lg:text-[20px] lg:leading-[27px]">
          {str(c, "descriptionLine1")}
          <br className="hidden lg:block" /> {str(c, "descriptionLine2")}
          <br className="hidden lg:block" /> {str(c, "descriptionLine3")}
        </p>
      </div>
    </section>
  );
}
