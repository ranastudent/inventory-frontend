import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Client-rendered dashboard that talks to the separate inventory-backend API.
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
