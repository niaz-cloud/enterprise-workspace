import { str, type Content } from "@/features/cms/lib/content";

/** Renders a titled block of body text. Paragraphs are split on blank lines. */
export function RichTextRenderer({ content }: { content: Content }) {
  const eyebrow = str(content, "eyebrow");
  const title = str(content, "title");
  const image = str(content, "image");
  const body = str(content, "body");
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (!title && paragraphs.length === 0 && !image) return null;

  return (
    <section className="border-t border-border bg-background py-24">
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={title || ""}
            className="mb-8 aspect-video w-full rounded-xl border border-border object-cover"
          />
        )}
        {eyebrow && (
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {eyebrow}
          </span>
        )}
        {title && (
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
        )}
        <div className="mt-6 space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-balance leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
