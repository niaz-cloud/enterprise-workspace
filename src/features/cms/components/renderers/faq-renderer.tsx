import { Faq } from "@/components/sections/faq";
import { str, rows, type Content } from "@/features/cms/lib/content";

export function FaqRenderer({ content }: { content: Content }) {
  const items = rows(content, "items").map((r) => ({
    question: str(r, "question"),
    answer: str(r, "answer"),
  }));
  if (items.length === 0) return null;

  return (
    <Faq
      eyebrow={str(content, "eyebrow") || undefined}
      title={str(content, "title") || "Frequently asked questions"}
      items={items}
    />
  );
}
