import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  images: {
    // Uploaded photos come through /uploads, see app/uploads/[...path]/route.ts
    localPatterns: [{ pathname: "/uploads/**" }, { pathname: "/photos/**" }, { pathname: "/brand/**" }],
    // The still picture of a YouTube video. Our server gets it, so a visitor meets YouTube only after pressing play.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24,
  },
  experimental: {
    // Six photos of up to 600 KB, plus the other form fields
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
