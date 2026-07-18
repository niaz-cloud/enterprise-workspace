import { SectionHeading } from "@/components/ui/section-heading";
import { str, rows, type Content } from "@/features/cms/lib/content";

export function FeatureGridRenderer({ content }: { content: Content }) {
  const eyebrow = str(content, "eyebrow");
  const title = str(content, "title");
  const description = str(content, "description");
  const features = rows(content, "features");
  if (features.length === 0 && !title) return null;

  return (
    <section className="border-t border-border bg-background py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {title && (
          <SectionHeading
            eyebrow={eyebrow || undefined}
            title={title}
            description={description || undefined}
          />
        )}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div
              key={`${str(f, "title")}-${i}`}
              className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
            >
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {str(f, "title")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {str(f, "description")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
