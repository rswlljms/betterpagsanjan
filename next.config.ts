import type { NextConfig } from "next";

/**
 * Canonical URL placement is a deployment setting, not content: metadata,
 * canonical tags, the sitemap, and robots.txt all derive from it. This file
 * is loaded a few times per build, so keep the warning to real deployments
 * instead of every local build and CI run. See `.env.example`.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
if (process.env.SITE_LAUNCHED === "true") {
  if (!siteUrl || !siteUrl.startsWith("https://") || siteUrl.endsWith("/")) {
    throw new Error(
      "[betterpagsanjan] SITE_LAUNCHED=true requires NEXT_PUBLIC_SITE_URL to be set to a live https:// origin without a trailing slash.",
    );
  }
} else if (Boolean(process.env.VERCEL) && !siteUrl) {
  console.warn(
    "[betterpagsanjan] NEXT_PUBLIC_SITE_URL is not set. Metadata, the sitemap, and robots.txt will default to https://betterpagsanjan.org. Set NEXT_PUBLIC_SITE_URL explicitly in each deployment environment.",
  );
}

const baselineSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value:
      "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // Backstop for app/robots.ts: a crawler that ignores robots.txt is still
    // told not to index a pre-launch deployment. Mirrors the SITE_LAUNCHED
    // check there; keep the two in sync.
    const globalHeaders =
      process.env.SITE_LAUNCHED === "true"
        ? baselineSecurityHeaders
        : [
            ...baselineSecurityHeaders,
            { key: "X-Robots-Tag", value: "noindex, nofollow" },
          ];

    return [
      {
        source: "/:path*",
        headers: globalHeaders,
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  images: {
    // Keep the default SVG passthrough so the header and maps reuse one URL.
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
