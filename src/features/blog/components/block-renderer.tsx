import Link from "next/link";
import { Info, Lightbulb, CheckCircle2, AlertTriangle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Block } from "@/features/blog/lib/blocks";
import { str, strList, headingAnchor } from "@/features/blog/lib/content";

const CALLOUT_STYLES: Record<string, { box: string; icon: typeof Info }> = {
  info: { box: "border-information/30 bg-information-surface", icon: Info },
  tip: { box: "border-success/30 bg-success-surface", icon: Lightbulb },
  success: { box: "border-success/30 bg-success-surface", icon: CheckCircle2 },
  warning: { box: "border-warning/30 bg-warning-surface", icon: AlertTriangle },
};

function toEmbedUrl(url: string): string {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

function BlockView({ block, index }: { block: Block; index: number }) {
  const d = block.data;
  switch (block.type) {
    case "heading": {
      const text = str(d, "text");
      const level = typeof d.level === "number" ? d.level : 2;
      const id = headingAnchor(text, index);
      const cls = level === 2 ? "text-2xl sm:text-3xl" : level === 3 ? "text-xl sm:text-2xl" : "text-lg sm:text-xl";
      if (level === 3) return <h3 id={id} className={cn("mt-10 scroll-mt-24 font-heading font-semibold tracking-tight text-foreground", cls)}>{text}</h3>;
      if (level === 4) return <h4 id={id} className={cn("mt-8 scroll-mt-24 font-heading font-semibold tracking-tight text-foreground", cls)}>{text}</h4>;
      return <h2 id={id} className={cn("mt-12 scroll-mt-24 font-heading font-semibold tracking-tight text-foreground", cls)}>{text}</h2>;
    }
    case "paragraph":
      return <p className="mt-5 leading-relaxed text-foreground/90">{str(d, "text")}</p>;
    case "list": {
      const items = strList(d, "items");
      if (d.ordered === true) {
        return <ol className="mt-5 list-decimal space-y-2 pl-6 text-foreground/90">{items.map((it, i) => <li key={i}>{it}</li>)}</ol>;
      }
      return <ul className="mt-5 list-disc space-y-2 pl-6 text-foreground/90">{items.map((it, i) => <li key={i}>{it}</li>)}</ul>;
    }
    case "quote":
      return (
        <blockquote className="mt-6 border-l-4 border-primary/40 pl-5 text-lg italic text-foreground/80">
          {str(d, "text")}
          {str(d, "cite") && <footer className="mt-2 text-sm not-italic text-muted-foreground">— {str(d, "cite")}</footer>}
        </blockquote>
      );
    case "callout": {
      const variant = str(d, "variant", "info");
      const style = CALLOUT_STYLES[variant] ?? CALLOUT_STYLES.info;
      const Icon = style.icon;
      return (
        <div className={cn("mt-6 flex gap-3 rounded-xl border p-4", style.box)}>
          <Icon className="mt-0.5 size-5 shrink-0 text-foreground/70" />
          <div>
            {str(d, "title") && <p className="font-semibold text-foreground">{str(d, "title")}</p>}
            <p className="text-sm leading-relaxed text-foreground/80">{str(d, "text")}</p>
          </div>
        </div>
      );
    }
    case "code":
      return (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-navy">
          {str(d, "language") && (
            <div className="border-b border-navy-foreground/15 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-navy-foreground/60">{str(d, "language")}</div>
          )}
          <pre className="overflow-x-auto p-4 text-sm leading-relaxed"><code className="font-mono text-navy-foreground/90">{str(d, "code")}</code></pre>
        </div>
      );
    case "image": {
      const url = str(d, "url");
      if (!url) return null;
      return (
        <figure className="mt-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={str(d, "alt")} className="w-full rounded-xl border border-border" />
          {str(d, "caption") && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{str(d, "caption")}</figcaption>}
        </figure>
      );
    }
    case "video": {
      const url = str(d, "url");
      if (!url) return null;
      const embed = toEmbedUrl(url);
      const isIframe = embed !== url || /youtube|vimeo/.test(url);
      return (
        <figure className="mt-8">
          <div className="aspect-video overflow-hidden rounded-xl border border-border bg-black">
            {isIframe ? (
              <iframe src={embed} title={str(d, "caption") || "Video"} allowFullScreen className="h-full w-full" />
            ) : (
              <video src={url} controls className="h-full w-full" />
            )}
          </div>
          {str(d, "caption") && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{str(d, "caption")}</figcaption>}
        </figure>
      );
    }
    case "button": {
      const href = str(d, "href");
      const label = str(d, "label");
      if (!href || !label) return null;
      const external = /^https?:\/\//.test(href);
      return (
        <div className="mt-6">
          <Link
            href={href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {label}
          </Link>
        </div>
      );
    }
    case "embed": {
      const url = str(d, "url");
      if (!url) return null;
      return (
        <div className="mt-8 aspect-video overflow-hidden rounded-xl border border-border">
          <iframe src={toEmbedUrl(url)} title="Embedded content" allowFullScreen className="h-full w-full" />
        </div>
      );
    }
    case "table": {
      const headers = strList(d, "headers");
      const rows: string[][] = Array.isArray(d.rows)
        ? (d.rows as unknown[]).map((r) => (Array.isArray(r) ? r.map((c) => (typeof c === "string" ? c : "")) : []))
        : [];
      return (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            {headers.length > 0 && (
              <thead className="bg-muted/50">
                <tr>{headers.map((h, i) => <th key={i} className="px-4 py-2.5 text-left font-semibold text-foreground">{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className="border-t border-border">
                  {row.map((cell, c) => <td key={c} className="px-4 py-2.5 text-foreground/80">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "hr":
      return <hr className="mt-10 border-border" />;
    default:
      return null;
  }
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="max-w-none">
      {blocks.map((block, i) => (
        <BlockView key={block.id || i} block={block} index={i} />
      ))}
    </div>
  );
}
