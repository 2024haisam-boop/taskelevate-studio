import path from "node:path";
import type { NextConfig } from "next";

// The parent folder contains a different project with its own lockfile,
// so pin the workspace root to this folder explicitly.
const projectRoot = path.resolve(__dirname);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // short links for Instagram bios, DMs and ads (query strings such as UTM tags are passed through)
  async redirects() {
    return [
      { source: "/saas", destination: "/services/saas-animation", permanent: false },
      { source: "/3d", destination: "/services/3d-animation", permanent: false },
      { source: "/web", destination: "/services/interactive-websites", permanent: false },
      { source: "/video", destination: "/services/video-editing", permanent: false },
      { source: "/quote", destination: "/contact", permanent: false },
    ];
  },
};

export default nextConfig;
