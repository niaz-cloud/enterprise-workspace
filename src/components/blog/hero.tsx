import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function BlogHero({ content }: { content?: Content }) {
  const c = landingContent("BLOG_HERO", content);
  return (
    <section className={cn("bg-white pt-[40px] pb-[72px] sm:pt-[48px] sm:pb-[105px]", montserrat.variable)}>
      <div className="mx-auto flex w-full max-w-[880px] flex-col items-center gap-[14px] px-6">
        <div className="flex flex-col items-center gap-[12px]">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[10px] py-[5px] font-[family-name:var(--font-midvoy-nav)] text-[9px] leading-[10px] font-bold tracking-[0.18px] text-[#2563eb]">
            {str(c, "eyebrow")}
          </span>
          <h1 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[40px] leading-[1.05] font-semibold tracking-[-1.8px] text-[#0a1b33] sm:text-[48px] sm:leading-[52px] sm:tracking-[-2.2px]">
            {str(c, "title")}
          </h1>
        </div>
        <p className="max-w-[480px] text-center font-[family-name:var(--font-midvoy-nav)] text-[13px] leading-[18px] font-medium tracking-[-0.3px] text-[#64748b] sm:text-[14px] sm:leading-[19px]">
          {str(c, "description")}
        </p>
      </div>
    </section>
  );
}
