import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { SourceDirectory } from "@/components/civic/source-directory";
import { Container } from "@/components/ui/container";
import { getSuggestionHref } from "@/lib/corrections";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/sources"),
  title: "Sources",
  description:
    "Find the government records, laws, and secondary references behind BetterPagsanjan’s guides, with review dates and open data in JSON.",
};

const endpoints = [
  { href: "/api/v1", label: "Index of resources" },
  { href: "/api/v1/emergency", label: "Emergency contacts" },
  { href: "/api/v1/services", label: "Service finder records" },
  { href: "/api/v1/barangays", label: "Barangay list" },
  { href: "/api/v1/offices", label: "Government offices" },
  {
    href: "/api/v1/legislative",
    label: "Ordinances and resolutions",
  },
  { href: "/api/v1/transparency", label: "Transparency records" },
  {
    href: "/api/v1/procurement",
    label: "Municipal bids and awards",
  },
  {
    href: "/api/v1/projects",
    label: "DPWH contracts, GAA appropriations, and FY2027 proposals",
  },
  {
    href: "/api/v1/zonal-values",
    label: "BIR zonal values by barangay",
  },
  { href: "/api/v1/statistics", label: "Statistics" },
  { href: "/api/v1/sources", label: "Source registry" },
];

export default function SourcesPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Sources
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Find the government records and laws behind our guides. We use
              secondary references to check facts and add context.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <a
              href="#open-data"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Open data
              <ArrowDown className="size-4 shrink-0" aria-hidden />
            </a>
            <Link
              href="/about#verification-heading"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              How we check sources
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </Container>
      </header>

      <Container className="pt-5 pb-10 sm:pt-8 sm:pb-12">
        <SourceDirectory />
      </Container>

      <section
        id="open-data"
        aria-labelledby="open-data-heading"
        className="border-t border-line bg-surface py-10 sm:py-12"
      >
        <Container>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
            <div className="max-w-[68ch]">
              <h2
                id="open-data-heading"
                className="text-xl tracking-tight sm:text-2xl"
              >
                Open data
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-graphite">
                Use BetterPagsanjan’s read-only JSON files without an account or
                API key. They include our independence notice, review dates, and
                details about sources and verification.
              </p>
            </div>
            <a
              href="#source-registry"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              Back to sources <ArrowUp className="size-4" aria-hidden />
            </a>
          </div>
          <ul className="mt-4 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {endpoints.map(({ href, label }) => (
              <li key={href} className="bg-white">
                <a
                  href={href}
                  className="group flex h-full items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-primary-50 focus-visible:outline-offset-[-2px] sm:px-5 sm:py-4"
                >
                  <span>
                    <span className="block font-semibold text-link group-hover:underline">
                      {label}
                    </span>
                    <code className="mt-1 block text-[13px] text-muted">
                      {href}
                    </code>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-link"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        aria-label="Source reviews and corrections"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="Found outdated information?"
            links={[
              {
                label: "Suggest a correction",
                href: getSuggestionHref({
                  subject: "Sources",
                  path: "/sources",
                }),
              },
              { label: "Government directory", href: "/government" },
              { label: "About BetterPagsanjan", href: "/about" },
            ]}
          >
            <p>
              BetterPagsanjan is an independent civic guide. We correct our
              records when a better source becomes available. For current fees,
              requirements, or policies, confirm the details with the
              responsible government office.
            </p>
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
