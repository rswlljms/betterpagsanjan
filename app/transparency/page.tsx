import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, Clock, ExternalLink } from "lucide-react";
import {
  TransparencyFinder,
  type EnrichedTransparencyRecord,
  type TransparencyArea,
} from "@/components/civic/transparency-finder";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { LedgerSkeleton } from "@/components/ui/page-skeleton";
import {
  getLegislativeBySlug,
  getOrdinances,
  getResolutions,
} from "@/data/legislative/documents";
import { floodControlProjects } from "@/data/projects/flood-control";
import { projects } from "@/data/projects/projects";
import { site } from "@/data/site";
import { getSource, sources } from "@/data/sources";
import {
  getLatestTransparencyVerifiedAt,
  getTransparencyDocumentFormat,
  transparencyCategories,
  transparencyCoverageNotes,
  transparencyRecords,
} from "@/data/transparency/records";
import { formatMonthYear } from "@/lib/format";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/transparency"),
  title: "Transparency",
  description:
    "Verified municipal budgets, financial disclosures, and public documents for Pagsanjan — linked directly to official sources, with honest coverage of unverified areas.",
};

function getTransparencyYears(): string[] {
  const years = new Set<string>();
  for (const record of transparencyRecords) {
    if (record.year) years.add(record.year);
  }
  return [...years].sort((a, b) => b.localeCompare(a));
}

function getYearSummary(years: string[]): string | null {
  if (years.length === 0) return null;
  const unique = [...new Set(years)].sort((a, b) => b.localeCompare(a));
  if (unique.length === 1) return unique[0];
  return `${unique[unique.length - 1]}–${unique[0]}`;
}

function formatLegislationLabel(label: string): string {
  if (label !== label.toUpperCase()) return label;
  return label
    .toLowerCase()
    .replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

export default function TransparencyPage() {
  const latestVerifiedAt = getLatestTransparencyVerifiedAt();
  const years = getTransparencyYears();

  const areas: TransparencyArea[] = transparencyCategories.map((category) => ({
    ...category,
    coverageNote: transparencyCoverageNotes[category.id],
  }));

  const enrichedRecords: EnrichedTransparencyRecord[] = transparencyRecords.map(
    (record) => {
      const source = record.verification.sourceId
        ? getSource(record.verification.sourceId)
        : undefined;
      const relatedDoc = record.relatedLegislativeSlug
        ? getLegislativeBySlug(record.relatedLegislativeSlug)
        : undefined;
      const relatedLegislation = relatedDoc
        ? {
            href:
              relatedDoc.documentType === "ordinance"
                ? `/ordinances/${relatedDoc.slug}`
                : `/resolutions/${relatedDoc.slug}`,
            label: formatLegislationLabel(
              relatedDoc.number ?? relatedDoc.title,
            ),
          }
        : undefined;

      return {
        ...record,
        sourceName: source?.name,
        sourceOrganization: source?.organization,
        documentFormat: getTransparencyDocumentFormat(
          record.documentUrl ?? record.sourceUrl,
        ),
        relatedLegislation,
      };
    },
  );

  const ordinancesCount = getOrdinances().length;
  const resolutionsCount = getResolutions().length;
  const projectsCount = projects.length + floodControlProjects.length;
  const legacyArchive = getSource("pagsanjan-lgu-website");
  const officialPortal = getSource("pagsanjan-legislative-portal");

  const relatedSections = [
    {
      href: "/projects",
      title: "Public projects",
      cta: "Browse public projects",
      count: `${projectsCount} records`,
      description:
        "National GAA appropriations and DPWH implementation contracts in Pagsanjan (national funding, not municipal budget).",
    },
    {
      href: "/ordinances",
      title: "Ordinances",
      cta: "Browse ordinances",
      count: `${ordinancesCount} records`,
      description:
        "Municipal ordinances passed by the Sangguniang Bayan, including the appropriation ordinances behind the 2026 supplemental budgets.",
    },
    {
      href: "/resolutions",
      title: "Resolutions",
      cta: "Browse resolutions",
      count: `${resolutionsCount} records`,
      description:
        "Sangguniang Bayan resolutions indexed with document numbers, dates, and official document PDFs.",
    },
    {
      href: "/sources#open-data",
      title: "Sources & open data API",
      cta: "Browse sources & open data API",
      count: `${sources.length} sources · 9 JSON endpoints`,
      description:
        "Full source registry and BetterPagsanjan's independent read-only /api/v1 JSON feed with verification metadata.",
    },
  ];

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Transparency
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Verified public financial and governance records for Pagsanjan,
              linked directly to their official municipal documents. Figures are
              never estimated or invented.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <a
              href={site.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
            >
              Official municipal portal
              <ExternalLink className="size-4" aria-hidden />
            </a>
            {latestVerifiedAt ? (
              <p className="text-muted">
                Latest review{" "}
                <time dateTime={latestVerifiedAt}>
                  {formatMonthYear(latestVerifiedAt)}
                </time>
              </p>
            ) : null}
          </div>
        </Container>
      </header>

      <section aria-label="Verified public records" className="bg-white">
        <Container className="pt-5 pb-12 sm:pt-8 sm:pb-14">
          <Suspense fallback={<LedgerSkeleton />}>
            <TransparencyFinder
              areas={areas}
              records={enrichedRecords}
              years={years}
              officialWebsite={site.officialWebsite}
            />
          </Suspense>
        </Container>
      </section>

      <section
        aria-labelledby="coverage-heading"
        className="border-t border-line bg-surface py-10 sm:py-12"
      >
        <Container>
          <div className="max-w-[68ch]">
            <h2
              id="coverage-heading"
              className="text-xl tracking-tight text-ink sm:text-2xl"
            >
              Disclosure coverage
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              What BetterPagsanjan has verified from public municipal sources so
              far, and which areas are not yet published online.
            </p>
          </div>

          <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
            {areas.map((area) => {
              const areaRecords = transparencyRecords.filter(
                (record) => record.category === area.id,
              );
              const yearSummary = getYearSummary(
                areaRecords
                  .map((record) => record.year)
                  .filter((y): y is string => Boolean(y)),
              );
              const hasRecords = areaRecords.length > 0;

              return (
                <li
                  key={area.id}
                  className="grid gap-3 p-4 sm:px-6 sm:py-5 lg:grid-cols-[14rem_11.5rem_minmax(0,1fr)_auto] lg:items-start lg:gap-6"
                >
                  <div>
                    <h3 className="text-base leading-snug text-ink">
                      {area.name}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {area.description}
                    </p>
                  </div>

                  <div className="lg:pt-0.5">
                    {hasRecords ? (
                      <Badge variant="success" className="tabular-nums">
                        <BadgeCheck className="size-3.5" aria-hidden />
                        {areaRecords.length}{" "}
                        {areaRecords.length === 1 ? "record" : "records"}
                        {yearSummary ? ` · ${yearSummary}` : ""}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">
                        <Clock className="size-3.5" aria-hidden />
                        Not yet available
                      </Badge>
                    )}
                  </div>

                  <div className="text-sm leading-relaxed text-graphite">
                    <p>{area.coverageNote}</p>
                    {area.id === "open-data" ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">
                        Independent project feed: BetterPagsanjan publishes its
                        own structured records as read-only JSON at{" "}
                        <Link
                          href="/api/v1"
                          className="font-mono font-semibold text-link hover:underline"
                        >
                          /api/v1
                        </Link>{" "}
                        (not an official LGU dataset).
                      </p>
                    ) : null}
                  </div>

                  <div className="lg:text-right">
                    {hasRecords ? (
                      <Link
                        href={`/transparency?category=${area.id}`}
                        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline"
                      >
                        View {area.name.toLowerCase()}
                        <ArrowRight className="size-4 shrink-0" aria-hidden />
                      </Link>
                    ) : area.id === "open-data" ? (
                      <Link
                        href="/sources#open-data"
                        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline"
                      >
                        Open data API
                        <ArrowRight className="size-4 shrink-0" aria-hidden />
                      </Link>
                    ) : (
                      <a
                        href={site.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                      >
                        Official portal
                        <ExternalLink className="size-4 shrink-0" aria-hidden />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="related-records-heading"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <div className="max-w-[68ch]">
            <h2
              id="related-records-heading"
              className="text-xl tracking-tight text-ink sm:text-2xl"
            >
              Related public records
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Other verified civic records indexed elsewhere on BetterPagsanjan.
            </p>
          </div>

          <ul className="mt-6 grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0">
            {relatedSections.map((item, index) => (
              <li
                key={item.href}
                className={
                  index >= 2 ? "sm:border-t sm:border-line" : undefined
                }
              >
                <Link
                  href={item.href}
                  className="group flex h-full flex-col justify-between py-5"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-base font-semibold text-ink group-hover:text-link group-hover:underline sm:text-lg">
                        {item.title}
                      </span>
                      <span className="text-xs font-medium text-muted tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-graphite">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link group-hover:underline">
                    {item.cta}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <aside
            aria-label="Independence and sources"
            className="mt-10 rounded-xl bg-bp-info-banner-bg p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-ink">
              Independent civic index
            </h2>
            <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-graphite">
              BetterPagsanjan is an independent project and is not operated by
              the Municipality of Pagsanjan. Every transparency record links to
              its original official document with verification and review dates.
              Nothing in this section is created or estimated by
              BetterPagsanjan.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              {officialPortal?.url ? (
                <a
                  href={officialPortal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                >
                  Official portal (pagsanjanlaguna.com)
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
              ) : null}
              {legacyArchive?.url ? (
                <a
                  href="https://pagsanjan.gov.ph/?page_id=802"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                >
                  Legacy .gov.ph transparency archive
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
              ) : null}
              <Link
                href="/sources"
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline"
              >
                Full source registry
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </div>
          </aside>
        </Container>
      </section>
    </div>
  );
}
