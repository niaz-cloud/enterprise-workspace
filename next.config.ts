import path from "node:path";
import type { NextConfig } from "next";

// Content-Security-Policy, report-only for now so we can watch real traffic
// for violations before switching to enforcing. Notes on the two things that
// would otherwise look suspicious in this policy:
//  - img-src allows res.cloudinary.com: Cloudinary is the production media
//    host (see images.remotePatterns below); "data:" covers next/image blur
//    placeholders.
//  - script-src and style-src both need 'unsafe-inline': this app has 13
//    inline <script type="application/ld+json"> JSON-LD sites (e.g.
//    src/app/layout.tsx, blog/[slug]/page.tsx, careers/page.tsx) plus many
//    inline style={{...}} props (e.g. the hero's decorative gradients).
//    Verified empirically in report-only mode: Chrome gates JSON-LD <script>
//    elements under script-src same as any other inline script, regardless of
//    the non-executable type — so 'unsafe-inline' is required there too, not
//    just for style-src. There's no nonce plumbing in this app yet, so
//    allowing inline script/style is the pragmatic choice for this first
//    pass; tightening it (nonces threaded through all 13 JSON-LD sites,
//    removing 'unsafe-inline') is follow-up work, not part of this change.
//  - Known remaining report-only finding, deliberately NOT papered over:
//    /admin/login (only that page, out of /, /blog, /contact, /careers,
//    /case-studies, /admin/login — all checked against a production build)
//    logs one 'unsafe-eval' violation, most likely from the
//    react-hook-form + @hookform/resolvers/zod stack used by the login form.
//    Left un-silenced on purpose: adding 'unsafe-eval' would weaken script-src
//    for the entire app to work around one isolated, unexplained case. This
//    is exactly what report-only mode is for — resolve this (or confirm it's
//    unavoidable) before ever switching this header to enforcing.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://res.cloudinary.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Self-contained server build for Docker: .next/standalone + a minimal
  // server.js with only the node_modules actually used. Does NOT include
  // public/ or .next/static — the Dockerfile copies those in separately.
  output: "standalone",
  turbopack: {
    root: path.join(__dirname),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy-Report-Only", value: CSP },
          // frame-ancestors above is the modern equivalent; X-Frame-Options
          // is kept too for older browsers that don't support CSP framing
          // control.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // 2 years, applies to subdomains. Not submitting to the HSTS
          // preload list here — that's a separate, deliberate step
          // (hstspreload.org) once we're confident every subdomain is
          // HTTPS-only.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Server actions default to a 1MB body cap; the careers apply form
      // accepts resumes up to RESUME_MAX_BYTES (5MB), so raise the ceiling
      // with headroom for the rest of the multipart form fields.
      bodySizeLimit: "6mb",
    },
  },
  // The Analytics module has been merged into the executive Dashboard.
  // Any legacy Analytics URL now redirects to the Dashboard; the analytics
  // services/repositories/APIs remain and power the Dashboard.
  async redirects() {
    return [
      { source: "/admin/analytics", destination: "/admin", permanent: false },
      { source: "/admin/analytics/:path*", destination: "/admin", permanent: false },
    ];
  },
  images: {
    // Serve modern formats (AVIF first, then WebP) with automatic fallback.
    formats: ["image/avif", "image/webp"],
    // Cloudinary is the production media host; local-disk media is served from
    // the same origin (/api/media/file/...) and needs no remote pattern.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
