import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { FIGMA_ARTICLE_BLOCKS, FIGMA_BLOG_POSTS } from "../src/features/blog/lib/figma-presentation";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}
function id() {
  return Math.random().toString(36).slice(2, 10);
}

const CATEGORIES = ["Articles", "Case Studies", "Funding", "Innovation", "Press Release"];
const TAGS = ["Next.js", "React", "Node.js", "TypeScript", "Docker", "AWS", "PostgreSQL", "Kubernetes"];

const AUTHORS = [
  { name: "Ayesha Rahman", position: "Principal Engineer", bio: "Ayesha leads platform engineering at Midvoy, focusing on distributed systems and developer experience.", email: "ayesha@midvoy.com", linkedin: "https://linkedin.com/in/ayesha", github: "https://github.com/ayesha" },
  { name: "Tobias Meyer", position: "Cloud Architect", bio: "Tobias designs resilient cloud infrastructure for European enterprises and writes about DevOps culture.", email: "tobias@midvoy.com", linkedin: "https://linkedin.com/in/tobias", github: null },
];

function post(title: string, excerpt: string, content?: Prisma.InputJsonValue): { title: string; excerpt: string; content: Prisma.InputJsonValue } {
  return {
    title,
    excerpt,
    content: content ?? [
      { id: id(), type: "paragraph", data: { text: excerpt } },
      { id: id(), type: "heading", data: { level: 2, text: "Why it matters" } },
      { id: id(), type: "paragraph", data: { text: "Modern engineering teams need reliable, well-architected systems. Here we walk through the practical decisions that shaped our approach and the trade-offs we weighed along the way." } },
      { id: id(), type: "list", data: { ordered: false, items: ["Resilience by default", "Observability from day one", "Security-first delivery"] } },
      { id: id(), type: "callout", data: { variant: "tip", title: "Pro tip", text: "Start with clear service boundaries before optimizing for scale." } },
      { id: id(), type: "heading", data: { level: 2, text: "Implementation" } },
      { id: id(), type: "code", data: { language: "ts", code: "export async function handler(req: Request) {\n  const data = await service.load();\n  return Response.json({ data });\n}" } },
      { id: id(), type: "quote", data: { text: "Simplicity is the ultimate sophistication in system design.", cite: "Engineering handbook" } },
      { id: id(), type: "paragraph", data: { text: "In the end, the goal is maintainable software that serves the business for years, not just launch day." } },
    ] as unknown as Prisma.InputJsonValue,
  };
}

const CATEGORY_NAMES: Record<string, string> = {
  ARTICLES: "Articles",
  "CASE STUDIES": "Case Studies",
  FUNDING: "Funding",
  INNOVATION: "Innovation",
  "PRESS RELEASE": "Press Release",
};

const POSTS = FIGMA_BLOG_POSTS.map((item, index) => ({
  slug: item.slug,
  ...post(
    item.title,
    index === 0
      ? "In today's digital age, businesses face the constant challenge of enhancing efficiency, streamlining processes, and driving growth."
      : item.title,
    (index === 0 ? FIGMA_ARTICLE_BLOCKS : undefined) as Prisma.InputJsonValue | undefined
  ),
  categories: [CATEGORY_NAMES[item.category]],
  tags: ["Next.js", "React"],
  featured: index === 0,
  publishedAt: new Date(item.date),
}));

const LEGACY_DEMO_SLUGS = [
  "scaling-a-multi-tenant-platform-to-1m-users",
  "a-pragmatic-guide-to-kubernetes-for-small-teams",
  "shipping-ai-features-without-the-hype",
  "frontend-performance-lessons-from-real-projects",
];

async function main() {
  // Categories
  const catMap = new Map<string, string>();
  for (const name of CATEGORIES) {
    const slug = slugify(name);
    const c = await db.category.upsert({ where: { slug }, update: {}, create: { name, slug } });
    catMap.set(name, c.id);
  }
  console.log(`✓ Categories (${CATEGORIES.length})`);

  // Tags
  const tagMap = new Map<string, string>();
  for (const name of TAGS) {
    const slug = slugify(name);
    const t = await db.tag.upsert({ where: { slug }, update: {}, create: { name, slug } });
    tagMap.set(name, t.id);
  }
  console.log(`✓ Tags (${TAGS.length})`);

  // Authors
  const authorIds: string[] = [];
  for (const a of AUTHORS) {
    const slug = slugify(a.name);
    const author = await db.author.upsert({
      where: { slug },
      update: {},
      create: { name: a.name, slug, position: a.position, bio: a.bio, email: a.email, linkedin: a.linkedin, github: a.github },
    });
    authorIds.push(author.id);
  }
  console.log(`✓ Authors (${AUTHORS.length})`);

  await db.blogPost.deleteMany({ where: { slug: { in: LEGACY_DEMO_SLUGS } } });
  for (let i = 0; i < POSTS.length; i += 1) {
    const p = POSTS[i];
    const created = await db.blogPost.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        status: "PUBLISHED",
        publishedAt: p.publishedAt,
        readingTime: 4,
        isFeatured: p.featured,
      },
      create: {
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content,
          status: "PUBLISHED",
          publishedAt: p.publishedAt,
          readingTime: 4,
          isFeatured: p.featured,
          authorId: authorIds[i % authorIds.length],
      },
    });
    await db.postCategory.createMany({
      data: p.categories.map((c) => ({ postId: created.id, categoryId: catMap.get(c)! })),
      skipDuplicates: true,
    });
    await db.postTag.createMany({
      data: p.tags.map((t) => ({ postId: created.id, tagId: tagMap.get(t)! })),
      skipDuplicates: true,
    });
    await db.blogSeo.upsert({
      where: { postId: created.id },
      update: { title: p.title, description: p.excerpt, keywords: p.tags, robots: "index,follow", twitterCard: "summary_large_image" },
      create: { postId: created.id, title: p.title, description: p.excerpt, keywords: p.tags, robots: "index,follow", twitterCard: "summary_large_image" },
    });
  }
  console.log(`✓ Posts (${POSTS.length})`);

  console.log("\nBlog seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await db.$disconnect(); });
