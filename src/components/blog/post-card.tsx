import Image from "next/image";

export type BlogPostContent = {
  image: string;
  category: string;
  date: string;
  title: string;
  href?: string;
};

export function BlogPostCard({ post }: { post: BlogPostContent }) {
  return (
    <a href={post.href ?? "#"} className="flex w-full flex-col items-start gap-[13px] bg-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px]">
        <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </div>

      <div className="flex w-full flex-col items-start gap-[13px]">
        <div className="flex w-full items-center justify-between">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#eaf2ff] px-[9px] py-[5px] font-[family-name:var(--font-midvoy-nav)] text-[8px] leading-[9px] font-bold tracking-[0.16px] text-[#2563eb]">
            {post.category}
          </span>
          <span className="font-[family-name:var(--font-midvoy-nav)] text-[10px] leading-[14px] font-normal tracking-[-0.3px] text-[#838ba3]">
            {post.date}
          </span>
        </div>

        <h3 className="w-full font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[21px] font-medium tracking-[-0.7px] text-[#0a1b33]">
          {post.title}
        </h3>
      </div>
    </a>
  );
}
