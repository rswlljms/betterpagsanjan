import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, Clock, ExternalLink } from "lucide-react";
import {
  CivicNotice,
  type CivicNoticeLink,
} from "@/components/civic/civic-notice";
import { CoaAuditOverview } from "@/components/civic/coa-audit-overview";
import { AuditOpinionBadge } from "@/components/civic/finance-breakdown";
import { FinanceTrend } from "@/components/civic/finance-trend";
import {
  TransparencyFinder,
  type EnrichedTransparencyRecord,
  type TransparencyArea,
} from "@/components/civic/transparency-finder";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import {
  getLegislativeBySlug,
  getOrdinances,
  getResolutions,
} from "@/data/legislative/documents";
import { projects } from "@/data/projects/projects";
import { site } from "@/data/site";
import { getSource, sources } from "@/data/sources";
import { coaReports } from "@/data/transparency/coa";
import {
  getLatestTransparencyVerifiedAt,
  getTransparencyDocumentFormat,
  transparencyCategories,
  transparencyCoverageNotes,
  transparencyRecords,
} from "@/data/transparency/records";
import { formatMonthYear, formatPesos } from "@/lib/format";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/transparency"),
  title: "Transparency",
  description:
    "Compare Pagsanjan’s municipal finances, cash flows, COA audit opinions and findings, combined barangay finances, PhilGEPS procurement, and budget ordinances.",
};

function MunicipalFinances() {
  const latest = coaReports[0];
  const profile = latest.municipalFinance;
  const trend = coaReports.map(({ year, slug, municipalFinance }) => {
    const { incomePhp, expensesPhp, assetsPhp, liabilitiesPhp, cashFlow } =
      municipalFinance;
    return {
      year,
      slug,
      municipalFinance: {
        incomePhp,
        expensesPhp,
        assetsPhp,
        liabilitiesPhp,
        endingCashPhp: cashFlow?.endingPhp,
        netCashChangePhp: cashFlow?.netChangePhp,
      },
    };
  });
  return (
    <section
      id="municipal-finances"
      aria-labelledby="finance-heading"
      className="border-b border-line"
    >
      <Container className="grid gap-7 py-7 sm:py-9 lg:grid-cols-[2fr_3fr] lg:gap-14">
        <div>
          <h2
            id="finance-heading"
            className="text-xl tracking-tight text-ink sm:text-2xl"
          >
            {latest.year} municipal finances
          </h2>
          <p className="mt-1 text-sm text-muted">
            Commission on Audit (COA) · Annual report
          </p>
          <dl className="mt-5 tabular-nums">
            <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
              <dt>Revenue</dt>
              <dd className="font-semibold">
                {formatPesos(profile.incomePhp)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
              <dt>Expenses</dt>
              <dd className="font-semibold">
                {formatPesos(profile.expensesPhp)}
              </dd>
            </div>
            {profile.cashFlow ? (
              <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
                <dt>Ending cash</dt>
                <dd className="font-semibold">
                  {formatPesos(profile.cashFlow.endingPhp)}
                </dd>
              </div>
            ) : null}
            {profile.auditOpinion ? (
              <div className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                <dt>COA audit opinion</dt>
                <dd>
                  <AuditOpinionBadge opinion={profile.auditOpinion.opinion} />
                </dd>
              </div>
            ) : null}
            <div className="pt-4">
              <dt className="text-sm font-medium text-muted">
                Reported {profile.netResultPhp < 0 ? "deficit" : "surplus"}
              </dt>
              <dd className="text-3xl font-semibold tracking-tight text-link">
                {formatPesos(profile.netResultPhp)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-graphite">
            COA also accounts for financial assistance, subsidies and other
            non-operating income in this result.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
            <ButtonLink href={`/transparency/${latest.slug}`} size="sm">
              View breakdown <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <a
              href={latest.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              COA report (PDF) <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            PDF hosted by BetterGov.PH · Checked {latest.lastChecked}
          </p>
        </div>
        <FinanceTrend reports={trend} />
      </Container>
    </section>
  );
}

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
  const legacyArchive = getSource("pagsanjan-lgu-website");
  const officialPortal = getSource("pagsanjan-legislative-portal");

  const noticeLinks: CivicNoticeLink[] = [
    ...(officialPortal?.url
      ? [
          {
            label: "Official portal (pagsanjanlaguna.com)",
            href: officialPortal.url,
            external: true,
          },
        ]
      : []),
    ...(legacyArchive?.url
      ? [
          {
            label: "Legacy .gov.ph transparency archive",
            href: "https://pagsanjan.gov.ph/?page_id=802",
            external: true,
          },
        ]
      : []),
    { label: "Full source registry", href: "/sources" },
  ];

  const relatedSections = [
    {
      href: "/projects",
      title: "Public projects",
      cta: "Browse public projects",
      count: `${projects.length} records`,
      description:
        "Look up national appropriations and DPWH contracts by year, location, contractor or contract ID.",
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
      count: `${sources.length} sources · 10 JSON endpoints`,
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
              Compare Pagsanjan’s annual finances, explore bids and awards, and
              find the reports and ordinances behind the figures.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              prefetch={false}
              href="/transparency/procurement"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Procurement explorer <ArrowRight className="size-4" aria-hidden />
            </Link>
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

      <MunicipalFinances />

      <CoaAuditOverview />

      <section
        id="records"
        aria-labelledby="records-heading"
        className="bg-white"
      >
        <Container className="pt-5 pb-12 sm:pt-8 sm:pb-14">
          <h2
            id="records-heading"
            className="mb-4 text-xl tracking-tight text-ink sm:text-2xl"
          >
            Public records
          </h2>
          <Suspense
            fallback={
              <DirectoryFallback
                links={transparencyRecords.map(({ slug, title }) => ({
                  href: "/transparency/" + slug,
                  label: title,
                }))}
              />
            }
          >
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
              Which records BetterPagsanjan has checked against COA and
              municipal sources, and where information is still missing.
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
                    {area.id === "procurement" ? (
                      <Badge variant="primary">PhilGEPS archive</Badge>
                    ) : hasRecords ? (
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
                    {area.id === "procurement" ? (
                      <Link
                        href="/transparency/procurement"
                        prefetch={false}
                        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline"
                      >
                        Explore bids and awards
                        <ArrowRight className="size-4 shrink-0" aria-hidden />
                      </Link>
                    ) : hasRecords ? (
                      <Link
                        href={`/transparency?category=${area.id}#records`}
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

          <CivicNotice
            className="mt-10"
            title="Independent civic index"
            ariaLabel="Independence and sources"
            links={noticeLinks}
          >
            <p>
              BetterPagsanjan is an independent project and is not operated by
              the Municipality of Pagsanjan. We summarize published figures and
              link to the source documents so you can check them.
            </p>
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
