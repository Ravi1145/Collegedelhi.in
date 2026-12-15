import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig: NextConfig = {
  turbopack: {},
  // Each build worker has its own database pool; without a cap Hostinger's build (63 cores) exhausts the MySQL user limit
  experimental: { cpus: 2 },
  compress: true,
  // ✅ Keep nodemailer server-side only — prevents 'fs' error in client bundles
  serverExternalPackages: ['nodemailer', 'mysql2', 'bcryptjs', 'jsonwebtoken'],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        dns: false,
        child_process: false,
      }
    }
    return config
  },
  images: {
    formats: ["image/webp", "image/avif"],
    qualities: [75, 85, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      // Domain migration: collegedelhi.com → www.collegedelhi.in (path-preserving 301).
      // Requires collegedelhi.com + www.collegedelhi.com to stay attached to this Vercel project.
      ...["collegedelhi.com", "www.collegedelhi.com", "collegedelhi.in"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: "https://www.collegedelhi.in/:path*",
        statusCode: 301 as const,
      })),
      { source: "/admissions", destination: "/counselling", permanent: true },
      { source: "/admission", destination: "/counselling", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact", destination: "/counselling", permanent: true },
      // Old "JEE Main" exam slug (contained a space, always 404'd) → jee-main
      { source: "/cutoffs/JEE%20Main", destination: "/cutoffs/jee-main", permanent: true },
      { source: "/cutoffs/JEE%20Main/:college", destination: "/cutoffs/jee-main/:college", permanent: true },
      // Consolidate cannibalizing keyword pages into one canonical per keyword
      { source: "/top-colleges-in-delhi", destination: "/best-colleges-in-delhi", permanent: true },
      { source: "/top-engineering-colleges-delhi", destination: "/engineering-colleges-delhi", permanent: true },
      { source: "/top-10-engineering-colleges-in-delhi", destination: "/engineering-colleges-delhi", permanent: true },
      { source: "/best-mba-colleges-delhi", destination: "/mba-colleges-delhi", permanent: true },
      { source: "/top-10-mba-colleges-in-delhi", destination: "/mba-colleges-delhi", permanent: true },
      { source: "/top-10-medical-colleges-in-delhi", destination: "/medical-colleges-delhi", permanent: true },
      { source: "/fms-vs-iift", destination: "/fms-delhi-vs-iift-delhi", statusCode: 301 },
      // Standalone college pages that duplicated (and contradicted) the sourced college profiles.
      // One URL per college: /colleges/<slug> carries the fact-checked guide.
      { source: "/fms-delhi", destination: "/colleges/faculty-of-management-studies-delhi", permanent: true },
      { source: "/mdi-gurgaon", destination: "/colleges/mdi-gurgaon-management-development-institute", permanent: true },
      { source: "/iift-delhi", destination: "/colleges/indian-institute-of-foreign-trade-delhi", permanent: true },
      { source: "/lbsim-delhi", destination: "/colleges/lal-bahadur-shastri-institute-of-management-delhi", permanent: true },
      { source: "/imt-ghaziabad", destination: "/colleges/institute-of-management-technology-ghaziabad", permanent: true },
      { source: "/fore-school-management-delhi", destination: "/colleges/fore-school-of-management-new-delhi", permanent: true },
      // Page needs a fact-checked rewrite (was converted from a Pune MHT-CET page). Temporary redirect, not permanent.
      { source: "/engineering-admission-delhi-without-jee", destination: "/direct-admission-engineering-colleges-delhi", permanent: false },
    ]
  },
  async headers() {
    return [
      // Tell Google to index all public pages + add Last-Modified for crawl freshness
      {
        source: "/((?!admin|api).*)",
        headers: [
          { key: "X-Robots-Tag", value: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
          { key: "Last-Modified", value: new Date().toUTCString() },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Block indexing of admin
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      // NOTE: /_next/static cache headers intentionally omitted — Vercel sets
      // immutable cache-control on /_next/static automatically. Adding it here
      // triggers a Next.js warning and can break dev HMR.
      // Cache all public content pages (keyword pages, colleges, blog, tools)
      {
        source: "/((?!api|admin|_next).*)",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=3600" },
        ],
      },
    ]
  },
};

export default withPWA(nextConfig);
