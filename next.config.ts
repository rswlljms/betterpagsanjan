import type { NextConfig } from "next";

/**
 * Canonical URL placement is a deployment setting, not content: metadata,
 * canonical tags, the sitemap, and robots.txt all derive from it. This file
 * is loaded a few times per build, so keep the warning to real deployments
 * instead of every local build and CI run. See `.env.example`.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
if (process.env.SITE_LAUNCHED === "true") {
  if (
    !siteUrl ||
    !siteUrl.startsWith("https://") ||
    siteUrl.endsWith("/") ||
    siteUrl === "https://betterpagsanjan.org"
  ) {
    throw new Error(
      "[betterpagsanjan] SITE_LAUNCHED=true requires NEXT_PUBLIC_SITE_URL to be set to a live https:// origin without a trailing slash (and not the unregistered placeholder https://betterpagsanjan.org).",
    );
  }
} else if (Boolean(process.env.VERCEL) && !siteUrl) {
  console.warn(
    "[betterpagsanjan] NEXT_PUBLIC_SITE_URL is not set. Metadata, the sitemap, and robots.txt will advertise the placeholder https://betterpagsanjan.org, which is not registered. Set it in the deployment environment before launch.",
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
    // The logo SVGs are first-party static assets in public/ — serving them
    // through next/image is safe. The CSP keeps the optimizer locked down.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
