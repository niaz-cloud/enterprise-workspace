"use client";

import { useState } from "react";
import { Link2, Check } from "lucide-react";
import { FaXTwitter, FaLinkedinIn } from "react-icons/fa6";

import { Button } from "@/components/ui/button";

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);

  function fullUrl() {
    if (typeof window !== "undefined") return `${window.location.origin}${path}`;
    return path;
  }

  function copy() {
    navigator.clipboard.writeText(fullUrl()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  function share(network: "x" | "linkedin") {
    const url = encodeURIComponent(fullUrl());
    const text = encodeURIComponent(title);
    const href =
      network === "x"
        ? `https://twitter.com/intent/tweet?url=${url}&text=${text}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    window.open(href, "_blank", "noopener,noreferrer,width=600,height=500");
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Share</span>
      <Button variant="outline" size="icon" aria-label="Share on X" onClick={() => share("x")}>
        <FaXTwitter className="size-3.5" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Share on LinkedIn" onClick={() => share("linkedin")}>
        <FaLinkedinIn className="size-3.5" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Copy link" onClick={copy}>
        {copied ? <Check className="size-3.5 text-success" /> : <Link2 className="size-3.5" />}
      </Button>
    </div>
  );
}
