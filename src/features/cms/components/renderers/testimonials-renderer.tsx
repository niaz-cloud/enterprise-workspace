import { SectionHeading } from "@/components/ui/section-heading";
import { TestimonialCard } from "@/components/sections/testimonial-card";
import { str, rows, type Content } from "@/features/cms/lib/content";

export function TestimonialsRenderer({ content }: { content: Content }) {
  const items = rows(content, "items");
  if (items.length === 0) return null;

  const title = str(content, "title");

  return (
    <section className="border-t border-border bg-section py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {title && (
          <SectionHeading eyebrow={str(content, "eyebrow") || undefined} title={title} />
        )}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <TestimonialCard
              key={`${str(t, "role")}-${i}`}
              testimonial={{
                quote: str(t, "quote"),
                role: str(t, "role"),
                context: str(t, "context"),
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
