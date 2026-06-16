import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.kapruka.com" },
      { protocol: "https", hostname: "kapruka.com" },
      { protocol: "https", hostname: "*.kapruka.com" },
      { protocol: "https", hostname: "images.kapruka.com" },
      { protocol: "https", hostname: "cdn.shopify.com" },
    ],
  },
};

export default nextConfig;
