"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

/**
 * Debounced search input for /blog/search. Pushes the query into the URL
 * (?q=) so results stay server-rendered, shareable, and back-button friendly.
 */
export function BlogSearchBox({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Don't re-navigate on mount for the value already in the URL.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const q = value.trim();
      router.replace(q ? `/blog/search?q=${encodeURIComponent(q)}` : "/blog/search");
    }, 350);
    return () => clearTimeout(timer);
  }, [value, router]);

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search articles, topics, authors…"
        className="h-12 pl-10 text-base"
        aria-label="Search articles"
        autoFocus
      />
    </form>
  );
}
