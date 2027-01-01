import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages read the docs and examples from content/ (see scripts/sync-content.mjs).
  outputFileTracingIncludes: { "/**": ["./content/**", "./blog/**"] },
  // A browser shows the installer, to read it before running it, and doesn't download it.
  headers: async () => [
    {
      source: "/install.sh",
      headers: [
        { key: "Content-Type", value: "text/plain; charset=utf-8" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
  ],
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
