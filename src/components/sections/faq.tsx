import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/section-heading";

export type FaqItem = { question: string; answer: string };

export function Faq({
  eyebrow = "FAQ",
  title,
  items,
}: {
  eyebrow?: string;
  title: string;
  items: readonly FaqItem[];
}) {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} />

        <Accordion className="mt-12">
          {items.map((item, i) => (
            <AccordionItem key={item.question} value={`item-${i}`} className="border-border py-1">
              <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
