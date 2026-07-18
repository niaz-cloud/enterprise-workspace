"use client";

import { useEffect } from "react";

/**
 * Fires a one-shot view beacon for an article. Kept client-side (instead of
 * recording during render) so the article page can remain statically generated
 * with ISR — no request-time APIs in the page itself.
 */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const body = JSON.stringify({ slug });
    try {
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/blog/views", new Blob([body], { type: "application/json" }));
        return;
      }
    } catch {
      // fall through to fetch
    }
    void fetch("/api/blog/views", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  }, [slug]);

  return null;
}
