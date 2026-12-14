import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages read the docs and examples from content/ (see scripts/sync-content.mjs).
  outputFileTracingIncludes: { "/**": ["./content/**"] },
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
