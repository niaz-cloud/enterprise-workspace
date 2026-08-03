import type { PublicPostSummary } from "@/features/blog/types";
import type { Block } from "@/features/blog/lib/blocks";

const INTRO =
  "In today's digital age, businesses face the constant challenge of enhancing efficiency, streamlining processes, and driving growth. SaaS has emerged as a game-changing solution, enabling organizations to unlock their true potential by harnessing the power of cloud-based applications. In this article, we will delve into the world of SaaS, exploring its benefits, implementation strategies, and the impact it can have on businesses across industries.";

export const FIGMA_ARTICLE_BLOCKS: Block[] = [
  { id: "intro", type: "paragraph", data: { text: INTRO } },
  { id: "functions", type: "heading", data: { level: 2, text: "Transforming Business Functions with SaaS" } },
  { id: "functions-copy", type: "paragraph", data: { text: INTRO } },
  { id: "benefits", type: "heading", data: { level: 2, text: "Benefits of SaaS Adoption" } },
  {
    id: "benefits-copy",
    type: "paragraph",
    data: {
      text: "In today’s digital age, businesses face the constant challenge of enhancing efficiency, streamlining processes, and driving growth. Software as a Service (SaaS) has emerged as a game-changing solution, enabling organizations to unlock their true potential by harnessing the power of cloud-based applications. In this article, we will delve into the world of SaaS, exploring its benefits, implementation strategies, and the impact it can have on businesses across industries.",
    },
  },
  {
    id: "savings",
    type: "paragraph",
    data: {
      text: "SaaS empowers organizations to say goodbye to large upfront software investments. With subscription-based pricing models, businesses can scale their software usage as needed, paying only for the features and resources they require. This flexibility enables cost savings while providing the ability to adapt quickly to changing business demands",
    },
  },
  { id: "list-label", type: "paragraph", data: { text: "List of benefits", strong: true } },
  {
    id: "benefit-list",
    type: "list",
    data: {
      ordered: false,
      items: [
        "Cost Savings and Scalability",
        "Seamless Updates and Maintenance-",
        "Accessibility and Collaboration",
        "SaaS Implementation Strategies",
        "Identify Business Needs",
      ],
    },
  },
  {
    id: "future",
    type: "paragraph",
    data: {
      text: "As technology continues to evolve, the SaaS landscape is poised for even greater advancements. The integration of artificial intelligence, machine learning, and big data analytics within SaaS applications will further empower businesses to make data-driven decisions, automate processes, and deliver enhanced user experiences.",
    },
  },
  {
    id: "collaboration",
    type: "paragraph",
    data: {
      text: "The cloud-based nature of SaaS allows for easy access to applications from any location and device with an internet connection. This accessibility promotes collaboration among teams, regardless of geographical boundaries, enhancing productivity and efficiency across the organization.",
    },
  },
  { id: "conclusion", type: "heading", data: { level: 2, text: "Conclusion" } },
  {
    id: "conclusion-copy",
    type: "paragraph",
    data: {
      text: "Software as a Service has revolutionized the way businesses operate, providing unprecedented flexibility, cost savings, and scalability. By embracing SaaS solutions, organizations can streamline operations, boost productivity, and stay ahead of the competition in today’s dynamic business landscape. As we look to the future, SaaS will continue to be a catalyst for innovation.",
    },
  },
];

export const FIGMA_BLOG_POSTS = [
  {
    slug: "what-is-cac-and-how-do-i-calculate-it",
    image: "/brand/blog/post-cac.png",
    category: "ARTICLES",
    date: "Apr 5, 2023",
    title: "What is CAC and how do I calculate it?",
  },
  {
    slug: "recurring-revenue-financing-for-faster-growth",
    image: "/brand/blog/post-recurring-revenue.png",
    category: "CASE STUDIES",
    date: "Mar 5, 2023",
    title: "How you can use recurring revenue financing for faster growth without dilution",
  },
  {
    slug: "announcing-slang-ai-funding",
    image: "/brand/blog/post-funding.png",
    category: "FUNDING",
    date: "Mar 15, 2022",
    title: "Announcing Slang.ai’s $20M in funding",
  },
  {
    slug: "announcing-slang-ai-funding-innovation",
    image: "/brand/blog/post-slang-funding.png",
    category: "INNOVATION",
    date: "Feb 28, 2022",
    title: "Announcing Slang.ai’s $20M in funding",
  },
  {
    slug: "building-a-navigation-component-with-variables",
    image: "/brand/blog/post-navigation-component.png",
    category: "PRESS RELEASE",
    date: "Feb 6, 2022",
    title: "Building a Navigation Component with Variables",
  },
  {
    slug: "how-to-create-an-effective-design-portfolio",
    image: "/brand/blog/post-design-portfolio.png",
    category: "INNOVATION",
    date: "Jan 12, 2022",
    title: "How to Create an Effective Design Portfolio",
  },
] as const;

const presentationBySlug = new Map<string, (typeof FIGMA_BLOG_POSTS)[number]>(
  FIGMA_BLOG_POSTS.map((post) => [post.slug, post])
);

export function presentPost(post: PublicPostSummary) {
  const fallback = presentationBySlug.get(post.slug);
  return {
    image: post.featuredImageUrl || fallback?.image || "/brand/blog/post-cac.png",
    category: post.categories[0]?.name.toUpperCase() || fallback?.category || "ARTICLES",
    date:
      post.publishedAt?.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }) || fallback?.date || "",
    title: post.title,
    href: `/blog/${post.slug}`,
  };
}

export function figmaPost(slug: string) {
  return presentationBySlug.get(slug);
}
