"use client";

import { motion } from "framer-motion";
import { MapPin, Mail, Phone, ExternalLink, Building2 } from "lucide-react";

import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { officeLocations } from "@/lib/contact-data";

export function OfficeLocations() {
  return (
    <section className="border-t border-border bg-section py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Office Locations" title="Where to find us" />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {officeLocations.map((office, i) => (
            <motion.div
              key={office.city}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="flex flex-col rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="size-5" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{office.city}</h3>
              <span className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {office.type}
              </span>

              <div className="mt-4 flex-1 space-y-2.5 text-sm">
                {office.address && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    <span>{office.address}</span>
                  </div>
                )}
                {office.phone && (
                  <a
                    href={`tel:${office.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                  >
                    <Phone className="size-3.5 shrink-0" />
                    {office.phone}
                  </a>
                )}
                {office.email && (
                  <a
                    href={`mailto:${office.email}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-primary"
                  >
                    <Mail className="size-3.5 shrink-0" />
                    {office.email}
                  </a>
                )}
                {office.note && (
                  <p className="text-muted-foreground">{office.note}</p>
                )}
              </div>

              {office.mapsQuery && (
                <Button
                  variant="outline"
                  size="sm"
                  className="group mt-5 w-fit"
                  render={
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.mapsQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  nativeButton={false}
                >
                  View on Google Maps
                  <ExternalLink className="size-3.5" />
                </Button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
