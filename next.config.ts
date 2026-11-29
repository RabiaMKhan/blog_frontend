import type { NextConfig } from "next";

// e.g. https://blog-api.onrender.com - set it when the API runs on another domain.
// The browser then calls /api/v1/* on this site and Next forwards it to the backend, so the
// refresh cookie stays first-party (Safari and private windows block third-party cookies).
const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return backendUrl
      ? [{ source: "/api/v1/:path*", destination: `${backendUrl}/api/v1/:path*` }]
      : [];
  },
  experimental: {
    agentFeedback: true,
  },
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
