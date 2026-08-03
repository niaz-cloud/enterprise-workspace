import Image from "next/image";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";

export function ArticleHero({
  category,
  title,
  date,
  image,
}: {
  category: string;
  title: string;
  date: string;
  image: string;
}) {
  return (
    <section className={cn("flex flex-col items-center bg-white pt-[100px] pb-[80px] lg:pt-[160px]", montserrat.variable)}>
      <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center gap-6 px-6 lg:px-0">
        <div className="flex flex-col items-center gap-4 pb-[10px]">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px] text-[#2563eb]">
            {category}
          </span>
          <h1 className="max-w-[1346px] text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.05] font-semibold tracking-[-1.6px] text-[#0a1b33] sm:text-[56px] sm:tracking-[-2.6px] lg:text-[72px] lg:leading-[75.6px] lg:tracking-[-3.6px]">
            {title}
          </h1>
        </div>
        <p className="text-center font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25px] font-medium tracking-[-0.5px] text-[#64748b] lg:text-[20px] lg:leading-[27px]">
          {date}
        </p>
      </div>

      <div className="mt-[65px] w-full max-w-[1104px] px-6 lg:px-0">
        <div className="relative aspect-[1104/594] w-full overflow-hidden rounded-[12px]">
          <Image src={image} alt={title} fill sizes="(min-width: 1104px) 1104px, 100vw" className="object-cover" priority />
        </div>
      </div>
    </section>
  );
}
