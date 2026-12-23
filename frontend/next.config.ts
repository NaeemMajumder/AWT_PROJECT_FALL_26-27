import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  images: {
    // Uploaded photos come through /uploads, see app/uploads/[...path]/route.ts
    localPatterns: [{ pathname: "/uploads/**" }, { pathname: "/photos/**" }, { pathname: "/brand/**" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24,
  },
  experimental: {
    // Pet photos and seller documents can be up to 2 MB, plus the other form fields
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
