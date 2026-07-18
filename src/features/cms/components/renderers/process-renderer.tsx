import { SectionHeading } from "@/components/ui/section-heading";
import { str, rows, type Content } from "@/features/cms/lib/content";

export function ProcessRenderer({ content }: { content: Content }) {
  const eyebrow = str(content, "eyebrow");
  const title = str(content, "title");
  const description = str(content, "description");
  const steps = rows(content, "steps");
  if (steps.length === 0 && !title) return null;

  return (
    <section className="border-t border-border bg-section py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {title && (
          <SectionHeading
            eyebrow={eyebrow || undefined}
            title={title}
            description={description || undefined}
          />
        )}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <div
              key={`${str(step, "title")}-${i}`}
              className="relative rounded-xl border border-border bg-card p-6"
            >
              <span className="font-heading text-2xl font-semibold text-primary/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
                {str(step, "title")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {str(step, "description")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
