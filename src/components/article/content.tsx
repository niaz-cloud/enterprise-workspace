import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import type { Block } from "@/features/blog/lib/blocks";
import { FIGMA_ARTICLE_BLOCKS } from "@/features/blog/lib/figma-presentation";
import { str, strList } from "@/features/blog/lib/content";

export function ArticleContent({ blocks = FIGMA_ARTICLE_BLOCKS }: { blocks?: Block[] }) {
  return (
    <section className={cn("flex flex-col items-center bg-white px-6 pt-[44px] pb-[80px] lg:px-0", montserrat.variable)}>
      <div className="flex w-full max-w-[946px] flex-col items-start gap-[25.2px] font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25.2px] font-medium tracking-[-0.3px] text-[#64748b]">
        {blocks.map((block) => {
          if (block.type === "heading") {
            return (
              <h2 key={block.id} className="font-[family-name:var(--font-midvoy-nav)] text-[40px] leading-[57.2px] font-bold tracking-[-2px] text-[#0a1b33]">
                {str(block.data, "text")}
              </h2>
            );
          }
          if (block.type === "list") {
            const items = strList(block.data, "items");
            const List = block.data.ordered === true ? "ol" : "ul";
            return (
              <List key={block.id} className={block.data.ordered === true ? "list-decimal pl-[27px]" : "list-disc pl-[27px]"}>
                {items.map((item) => <li key={item}>{item}</li>)}
              </List>
            );
          }
          const text = str(block.data, "text") || str(block.data, "code");
          if (!text) return null;
          return <p key={block.id} className={block.data.strong === true ? "font-semibold text-[#64748b]" : undefined}>{text}</p>;
        })}
      </div>
    </section>
  );
}
