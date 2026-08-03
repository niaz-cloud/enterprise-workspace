import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { BlogPostCard, type BlogPostContent } from "@/components/blog/post-card";

const POSTS: BlogPostContent[] = [
  {
    image: "/brand/blog/post-slang-funding.png",
    category: "INNOVATION",
    date: "Feb 28, 2022",
    title: "Announcing Slang.ai’s $20M in funding",
  },
  {
    image: "/brand/blog/post-navigation-component.png",
    category: "PRESS RELEASE",
    date: "Feb 6, 2022",
    title: "Building a Navigation Component with Variables",
  },
  {
    image: "/brand/blog/post-design-portfolio.png",
    category: "INNOVATION",
    date: "Jan 12, 2022",
    title: "How to Create an Effective Design Portfolio",
  },
];

export function ArticleMoreArticles({ posts = POSTS }: { posts?: BlogPostContent[] }) {
  return (
    <section className={cn("flex flex-col items-center bg-white px-6 py-[80px] lg:px-[60px]", montserrat.variable)}>
      <div className="flex w-full max-w-[1180px] flex-col items-center gap-[64px]">
        <h2 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[36px] leading-[1.1] font-bold tracking-[-1.4px] text-[#0a1b33] sm:text-[44px] lg:text-[52px] lg:leading-[57.2px] lg:tracking-[-2px]">
          More articles
        </h2>
        <div className="grid w-full grid-cols-1 gap-x-[32px] gap-y-[32px] sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post.title + post.date} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
