import { postService } from "@/features/blog/services/post-service";
import { siteConfig } from "@/lib/site-config";

// Generated per request from live published posts (avoids DB-at-build); the
// Cache-Control header lets a CDN cache the feed for an hour.
export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const site = siteConfig.url;
  const { items } = await postService.listPublished({ page: 1, pageSize: 48 });

  const feedItems = items
    .map((p) => {
      const url = `${site}/blog/${p.slug}`;
      return [
        "    <item>",
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        p.publishedAt ? `      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : "",
        p.excerpt ? `      <description>${escapeXml(p.excerpt)}</description>` : "",
        p.author ? `      <dc:creator>${escapeXml(p.author.name)}</dc:creator>` : "",
        ...p.categories.map((c) => `      <category>${escapeXml(c.name)}</category>`),
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)} — Knowledge Center</title>
    <link>${site}/blog</link>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(siteConfig.description)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${feedItems}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
