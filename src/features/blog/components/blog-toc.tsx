"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { TocEntry } from "@/features/blog/lib/content";

/**
 * Table of contents with scroll-spy: highlights the heading currently in view
 * and smooth-scrolls to a section on click. Anchor ids are produced by
 * `headingAnchor` and rendered onto the headings by the block renderer.
 */
export function BlogToc({ entries }: { entries: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const headings = entries
      .map((e) => document.getElementById(e.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (observed) => {
        const visible = observed
          .filter((o) => o.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      // Trigger when a heading crosses the upper third of the viewport.
      { rootMargin: "-80px 0px -70% 0px", threshold: [0, 1] }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [entries]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveId(id);
  };

  if (entries.length < 2) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">On this page</p>
      <ul className="mt-3 space-y-2 text-sm">
        {entries.map((e) => {
          const isActive = e.id === activeId;
          return (
            <li key={e.id} className={cn(e.level >= 3 && "pl-3", e.level >= 4 && "pl-6")}>
              <a
                href={`#${e.id}`}
                onClick={(ev) => handleClick(ev, e.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "block border-l-2 py-0.5 pl-3 transition-colors",
                  isActive
                    ? "border-primary font-medium text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {e.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
