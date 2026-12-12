import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.HANYU_E2E === "1" ? ".next-e2e" : ".next",
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
