import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Fragment } from "react";
import "./globals.css";
import { PwaRegister } from "@/components/civic/pwa-register";
import { AskWidget } from "@/components/civic/ask-widget";
import { EmergencyStrip } from "@/components/civic/emergency-strip";
import { SiteFooter } from "@/components/civic/site-footer";
import { SiteHeader } from "@/components/civic/site-header";
import { SkipLink } from "@/components/civic/skip-link";
import { site } from "@/data/site";
import { faviconSet } from "@/data/sources";

// Fonts are self-hosted (see app/fonts/README.md) so builds do not depend on
// Google Fonts' changing response format — which broke Turbopack builds.
// Matches BetterGov.ph typography: Figtree for display/headings + Inter for UI.
const figtree = localFont({
  src: [
    {
      path: "./fonts/figtree-latin-var.woff2",
      weight: "300 900",
      style: "normal",
    },
  ],
  variable: "--font-figtree",
  display: "swap",
  adjustFontFallback: "Arial",
});

// Inter for reading and civic UI text.
const inter = localFont({
  src: [
    {
      path: "./fonts/inter-latin-var.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: "Arial",
});

// Self-hosted SIL OFL fallback behind native "Avenir Next" / "Avenir" for the
// footer wordmark (Avenir itself is commercial/proprietary; see app/fonts/README.md).
const nunitoSansBold = localFont({
  src: [
    {
      path: "./fonts/nunito-sans-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-wordmark",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: faviconSet.shortcutIcon, type: "image/x-icon" },
      { url: faviconSet.iconPng, sizes: "512x512", type: "image/png" },
      ...([16, 32, 48, 64, 128, 192, 256] as const).map((size) => ({
        url: `${faviconSet.directory}/favicon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
    ],
    shortcut: [{ url: faviconSet.shortcutIcon, type: "image/x-icon" }],
    apple: [{ url: faviconSet.appleIcon, sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    locale: "en_PH",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.open-meteo.com" />
        <link rel="preconnect" href="https://tile.openstreetmap.org" />
      </head>
      <body
        className={`${figtree.variable} ${inter.variable} ${nunitoSansBold.variable} font-ui`}
      >
        <SkipLink />
        <EmergencyStrip />
        <SiteHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="focus-visible:outline-offset-[-2px]"
        >
          {/* A keyed fragment lets React retry the route without hydrating main twice. */}
          <Fragment key="route">{children}</Fragment>
        </main>
        <SiteFooter />
        <AskWidget
          summariesEnabled={Boolean(process.env.LLM_API_KEY?.trim())}
        />
        <PwaRegister />
      </body>
    </html>
  );
}
