import { SectionHeading } from "@/components/ui/section-heading";
import { ContactForm } from "@/components/sections/contact-form";

export function ContactFormSection() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Start the Conversation"
          title="Tell us about your project"
          description="The more context you share, the more specific our first response can be."
        />
        <div className="mt-12">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
