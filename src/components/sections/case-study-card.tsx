import Link from "next/link";
import { ArrowRight, MapPin, Briefcase } from "lucide-react";

import { CaseStudyCover } from "@/components/sections/case-study-cover";
import { TechBadge } from "@/components/ui/tech-badge";
import type { CaseStudy } from "@/lib/case-studies-data";

export function CaseStudyCard({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <Link
      href={`/case-studies/${caseStudy.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
    >
      <CaseStudyCover icon={caseStudy.industryIcon} className="h-40" />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Briefcase className="size-3.5" />
            {caseStudy.industry}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {caseStudy.country}
          </span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
            {caseStudy.engagementModel}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-semibold text-foreground">
          {caseStudy.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {caseStudy.summary}
        </p>

        <ul className="mt-4 space-y-1.5">
          {caseStudy.cardResults.map((result) => (
            <li
              key={result}
              className="flex items-center gap-2 text-sm font-medium text-foreground/80"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-success" />
              {result}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {caseStudy.techStack.slice(0, 4).map((tech) => (
            <TechBadge key={tech.label} tech={tech} className="text-[0.7rem]" />
          ))}
        </div>

        <span className="group/link mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          Read full case study
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
