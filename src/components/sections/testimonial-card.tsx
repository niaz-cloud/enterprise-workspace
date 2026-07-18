import { Quote } from "lucide-react";

export type Testimonial = {
  quote: string;
  role: string;
  context: string;
};

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="rounded-xl border border-border bg-card p-8">
      <Quote className="size-8 text-primary/25" strokeWidth={1.5} />
      <p className="mt-4 text-balance text-lg leading-relaxed text-foreground/90">
        &ldquo;{testimonial.quote}&rdquo;
      </p>
      <div className="mt-6 border-t border-border pt-4">
        <p className="text-sm font-semibold text-foreground">
          {testimonial.role}
        </p>
        <p className="text-xs text-muted-foreground">{testimonial.context}</p>
      </div>
    </div>
  );
}
