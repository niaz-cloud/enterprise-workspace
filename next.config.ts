import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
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
