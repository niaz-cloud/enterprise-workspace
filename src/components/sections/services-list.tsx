"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/services-data";

export function ServicesList() {
  return (
    <section className="bg-background py-20" id="services-list">
      <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
        <Accordion defaultValue={[services[0].slug]}>
          {services.map((service) => (
            <AccordionItem
              key={service.slug}
              value={service.slug}
              id={service.slug}
              className="border-border py-2"
            >
              <AccordionTrigger className="py-5 hover:no-underline">
                <span className="flex items-start gap-4 text-left">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <service.icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block text-base font-semibold text-foreground">
                      {service.title}
                    </span>
                    <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                      {service.tagline}
                    </span>
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-8 pl-15">
                <p className="max-w-2xl leading-relaxed text-muted-foreground">
                  {service.overview}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground/60">
                      Benefits
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {service.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-start gap-2 text-sm text-foreground/80"
                        >
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground/60">
                      Technologies
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {service.technologies.map((tech) => (
                        <span
                          key={tech.label}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/75"
                        >
                          {tech.icon && <tech.icon className="size-3.5" />}
                          {tech.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Button
                  render={<Link href={`/contact?service=${service.slug}`} />}
                  nativeButton={false}
                  variant="outline"
                  className="group mt-7 border-primary/30 text-primary hover:bg-primary/5 hover:text-primary"
                >
                  Discuss {service.title}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
