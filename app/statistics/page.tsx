import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
} from "lucide-react";
import {
  CivicNotice,
  type CivicNoticeLink,
} from "@/components/civic/civic-notice";
import {
  StatisticsProfile,
  type BarangayStatRow,
  type CoverageGapItem,
  type EnrichedStatistic,
  type SourceConflictItem,
  type StatisticsSourceEntry,
  type UrbanRuralSummary,
} from "@/components/civic/statistics-profile";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { barangays } from "@/data/barangays/barangays";
import { site } from "@/data/site";
import { getSource, LAST_CHECKED, sources } from "@/data/sources";
import { statistics } from "@/data/statistics";
import { transparencyRecords } from "@/data/transparency/records";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/statistics"),
  title: "Statistics",
  description:
    "Verified census statistics for Pagsanjan, Laguna: 2015–2024 population trend, all 16 barangays, source conflicts, unpublished data gaps, and official citations.",
};

const TREND_IDS = ["population-2015", "population-2020", "population-2024"];
const INDICATOR_IDS = [
  "population-2024",
  "households-2024",
  "barangays",
  "income-class",
  "land-area",
];
const CONFLICT_IDS = new Set(["income-class", "land-area"]);
const SECONDARY_IDS = new Set(["households-2024"]);

function parseCount(raw?: string): number {
  if (!raw) return Number.NaN;
  return Number(raw.replace(/,/g, ""));
}

function getTrendPoints() {
  return TREND_IDS.flatMap((id) => {
    const stat = statistics.find((item) => item.id === id);
    if (!stat?.year) return [];
    const population = parseCount(stat.value);
    if (!Number.isFinite(population)) return [];
    return [
      {
        year: stat.year,
        population,
        context: stat.context ?? "",
      },
    ];
  });
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-PH");
}

export default function StatisticsPage() {
  const trendPoints = getTrendPoints();
  const pop2024Stat = statistics.find((item) => item.id === "population-2024");
  const pop2020Stat = statistics.find((item) => item.id === "population-2020");
  const householdsStat = statistics.find(
    (item) => item.id === "households-2024",
  );
  const barangaysStat = statistics.find((item) => item.id === "barangays");
  const incomeStat = statistics.find((item) => item.id === "income-class");
  const landAreaStat = statistics.find((item) => item.id === "land-area");

  const pop2024Value = parseCount(pop2024Stat?.value);
  const pop2020Value = parseCount(pop2020Stat?.value);
  const householdsValue = parseCount(householdsStat?.value);

  const growthSince2020 =
    Number.isFinite(pop2024Value) && Number.isFinite(pop2020Value)
      ? {
          diff: pop2024Value - pop2020Value,
          pct: ((pop2024Value - pop2020Value) / pop2020Value) * 100,
        }
      : null;

  const avgHouseholdSize =
    Number.isFinite(pop2024Value) &&
    Number.isFinite(householdsValue) &&
    householdsValue > 0
      ? (pop2024Value / householdsValue).toFixed(1)
      : null;

  const totalBarangayPop = barangays.reduce(
    (sum, item) => sum + (item.population2024 ?? 0),
    0,
  );

  const barangayRows: BarangayStatRow[] = barangays.map((item) => {
    const population2024 = item.population2024 ?? 0;
    return {
      id: item.id,
      slug: item.slug,
      name: item.name,
      psgcCode: item.psgcCode ?? "—",
      population2024,
      sharePct:
        totalBarangayPop > 0 ? (population2024 / totalBarangayPop) * 100 : 0,
      urbanRural: item.urbanRural ?? "Rural",
      description: item.description,
    };
  });

  const sortedByPop = [...barangayRows].sort(
    (a, b) => b.population2024 - a.population2024,
  );
  const urbanRows = barangayRows.filter((row) => row.urbanRural === "Urban");
  const ruralRows = barangayRows.filter((row) => row.urbanRural === "Rural");
  const urbanPopulation = urbanRows.reduce(
    (sum, row) => sum + row.population2024,
    0,
  );
  const ruralPopulation = ruralRows.reduce(
    (sum, row) => sum + row.population2024,
    0,
  );

  const urbanRural: UrbanRuralSummary = {
    totalPopulation: totalBarangayPop,
    urbanCount: urbanRows.length,
    urbanPopulation,
    urbanPct:
      totalBarangayPop > 0 ? (urbanPopulation / totalBarangayPop) * 100 : 0,
    ruralCount: ruralRows.length,
    ruralPopulation,
    ruralPct:
      totalBarangayPop > 0 ? (ruralPopulation / totalBarangayPop) * 100 : 0,
    largest: sortedByPop[0],
    smallest: sortedByPop[sortedByPop.length - 1],
  };

  const psaProclamation = getSource("psa");
  const dofIncome = getSource("dof-income-class");
  const betterGovPsgc = getSource("bettergov-psgc-api");
  const dtiCmci = getSource("dti-cmci");
  const philAtlas = getSource("philatlas-pagsanjan");
  const wikipedia = getSource("wikipedia-pagsanjan");

  const municipalIndicators: EnrichedStatistic[] = [
    ...INDICATOR_IDS.flatMap((id) => {
      const stat = statistics.find((item) => item.id === id);
      if (!stat) return [];
      const source = getSource(stat.sourceId);
      const status: EnrichedStatistic["status"] = CONFLICT_IDS.has(stat.id)
        ? "conflict"
        : SECONDARY_IDS.has(stat.id)
          ? "secondary"
          : "verified";
      return [
        {
          id: stat.id,
          label: stat.label,
          value: stat.value,
          context: stat.context,
          year: stat.year,
          sourceId: stat.sourceId,
          sourceName: source?.name ?? stat.sourceId,
          sourceUrl: stat.sourceUrl ?? source?.url,
          sourceType: source?.sourceType ?? "reference",
          note: stat.note,
          status,
        },
      ];
    }),
    {
      id: "psgc-code",
      label: "PSGC municipal code",
      value: "0403419000",
      context: "Region IV-A (CALABARZON) · Laguna · Pagsanjan",
      year: "2024",
      sourceId: "bettergov-psgc-api",
      sourceName:
        betterGovPsgc?.name ?? "BetterGov.PH — PSA Classification API",
      sourceUrl:
        "https://statistics.bettergov.ph/api/classification/psgc/Q2_2024/municipalities?prv=34&page_size=50",
      sourceType: "reference",
      note: "16 barangay codes span 0403419001 through 0403419016 in the PSGC Q2_2024 mirror (PSA remains authoritative).",
      status: "verified",
    },
  ];

  const conflicts: SourceConflictItem[] = [
    {
      id: "income-class",
      title: "Income classification",
      summaryRange:
        incomeStat?.value ?? "2nd class (DOF) · 3rd class (DTI CMCI)",
      entries: [
        {
          value: "2nd class",
          sourceName:
            dofIncome?.name ??
            "DOF Department Order No. 074-2024 — LGU Income Classification",
          sourceUrl: dofIncome?.url,
          authority: "Government order · DOF / UP Law ONAR",
          detail:
            "DOF Department Order No. 074-2024 (effective January 1, 2025, Annex A p. 13 / PDF p. 17) reclassified Pagsanjan from 3rd class to 2nd class under RA No. 11964.",
        },
        {
          value: "3rd class",
          sourceName: dtiCmci?.name ?? "DTI CMCI — Pagsanjan LGU profile",
          sourceUrl: dtiCmci?.url,
          authority: "Government profile · LGU-supplied",
          detail:
            "DTI Cities and Municipalities Competitiveness Index still lists Pagsanjan as a Third Class Municipality (its prior class under DOF Order No. 23-08).",
        },
        {
          value: "3rd class",
          sourceName:
            betterGovPsgc?.name ?? "BetterGov.PH — PSA Classification API",
          sourceUrl:
            "https://statistics.bettergov.ph/api/classification/psgc/Q2_2024/municipalities?prv=34&page_size=50",
          authority: "PSA Q2_2024 snapshot mirror",
          detail:
            "The Q2_2024 PSGC snapshot predates the January 1, 2025 reclassification and still lists 3rd class.",
        },
      ],
      guidance:
        "DOF Department Order No. 074-2024 took effect on January 1, 2025 under RA No. 11964, reclassifying Pagsanjan to 2nd class; older profiles still display the prior 3rd class.",
    },
    {
      id: "land-area",
      title: "Municipal land area",
      summaryRange:
        "27.40 km² (PhilAtlas) vs 26.36 km² (Wikipedia) — no PSA figure confirmed",
      entries: [
        {
          value: "27.40 km²",
          sourceName: philAtlas?.name ?? "PhilAtlas — Pagsanjan, Laguna",
          sourceUrl: philAtlas?.url,
          authority: "Secondary compilation",
          detail:
            "PhilAtlas secondary geographic profile reports 27.40 square kilometers.",
        },
        {
          value: "26.36 km²",
          sourceName: wikipedia?.name ?? "Wikipedia — Pagsanjan",
          sourceUrl: wikipedia?.url,
          authority: "Secondary compilation",
          detail:
            "Wikipedia's municipal infobox reports 26.36 square kilometers.",
        },
      ],
      guidance:
        landAreaStat?.note ??
        "No PSA-published land area figure could be verified, so both secondary figures are shown as a 26.4–27.4 km² range rather than averaged.",
    },
  ];

  const householdCaveat = {
    value: householdsStat?.value ?? "11,404",
    sourceName: wikipedia?.name ?? "Wikipedia — Pagsanjan",
    sourceUrl: householdsStat?.sourceUrl ?? wikipedia?.url,
    note:
      householdsStat?.note ??
      "Secondary compilation citing the PSA 2024 census. Verify directly against official PSA municipal census releases before formal citation.",
  };

  const coverageGaps: CoverageGapItem[] = [
    {
      id: "age-sex",
      topic: "Age & sex distribution",
      status: "not-yet-available",
      statusLabel: "Not yet available",
      explanation:
        "PSA has published national 2024 census age and sex figures, but no municipal-level Pagsanjan breakdown could be verified, so none is listed or estimated.",
    },
    {
      id: "poverty-income",
      topic: "Poverty & household income",
      status: "not-yet-available",
      statusLabel: "Not yet available",
      explanation:
        "No verified current municipal-level PSA poverty incidence or family income release for Pagsanjan has been indexed yet.",
    },
    {
      id: "economy-business",
      topic: "Economy, businesses & agriculture",
      status: "not-yet-available",
      statusLabel: "Not yet available",
      explanation:
        "No verified municipal totals for registered businesses, employment indicators, or agricultural production have been confirmed from public official releases.",
    },
    {
      id: "tourism-arrivals",
      topic: "Official tourism arrivals",
      status: "not-yet-available",
      statusLabel: "Not yet available",
      explanation:
        "No verified official municipal or Department of Tourism visitor arrival count for Pagsanjan or Pagsanjan Falls is indexed yet.",
    },
    {
      id: "budget-finance",
      topic: "Municipal budget & finance",
      status: "tracked-elsewhere",
      statusLabel: `${transparencyRecords.length} verified records`,
      explanation:
        "Compare Pagsanjan’s annual income, expenses, assets and liabilities using Commission on Audit reports. Supplemental budget ordinances are listed separately.",
      href: "/transparency#municipal-finances",
      ctaLabel: "Explore municipal finances",
    },
  ];

  const sourceEntries: StatisticsSourceEntry[] = [
    {
      id: "psa",
      name:
        psaProclamation?.name ??
        "Philippine Statistics Authority — 2024 Census of Population (Proclamation No. 973)",
      organization: psaProclamation?.organization,
      url: psaProclamation?.url,
      authorityLabel: "Government · Primary",
      authorityVariant: "success",
      covers:
        "Official presidential declaration of the 2024 Census of Population (POPCEN) results conducted by PSA",
      note: "Signed July 11, 2025 (Official Gazette certified PDF). Linked because psa.gov.ph blocks direct access.",
      lastChecked: psaProclamation?.accessedAt ?? LAST_CHECKED,
    },
    {
      id: "dof-income-class",
      name:
        dofIncome?.name ??
        "DOF Department Order No. 074-2024 — LGU Income Classification",
      organization: dofIncome?.organization,
      url: dofIncome?.url,
      authorityLabel: "Government · Primary",
      authorityVariant: "success",
      covers:
        "Reclassification of Pagsanjan, Laguna from 3rd class to 2nd class effective January 1, 2025 (Annex A p. 13 / PDF p. 17)",
      note: "Certified copy filed with the UP Law Center Office of the National Administrative Register (ONAR) under RA No. 11964.",
      lastChecked: dofIncome?.accessedAt ?? LAST_CHECKED,
    },
    {
      id: "bettergov-psgc-api",
      name:
        betterGovPsgc?.name ??
        "BetterGov.PH — PSA Classification API (PSGC mirror)",
      organization: betterGovPsgc?.organization,
      url: "https://statistics.bettergov.ph/api/classification/psgc/Q2_2024/barangays?reg=4&prv=34&mun=19",
      authorityLabel: "PSA snapshot mirror",
      authorityVariant: "primary",
      covers:
        "2015, 2020, and 2024 census populations; 16 barangay PSGC codes (0403419001–0403419016), urban/rural tags, and prior Q2_2024 income class",
      note: "PSGC Q2_2024 mirror of PSA classification data for Pagsanjan (0403419000); the 16 barangay 2024 counts sum to 45,602. PSA remains the authoritative source.",
      lastChecked: betterGovPsgc?.accessedAt ?? LAST_CHECKED,
    },
    {
      id: "dti-cmci",
      name: dtiCmci?.name ?? "DTI CMCI — Pagsanjan LGU profile",
      organization: dtiCmci?.organization,
      url: dtiCmci?.url,
      authorityLabel: "Government · LGU profile",
      authorityVariant: "success",
      covers: "Third Class Municipality income classification cross-check",
      note: "Department of Trade and Industry LGU profile supplied by the municipality; cited here specifically to show the income classification conflict with PSA PSGC text.",
      lastChecked: dtiCmci?.accessedAt ?? LAST_CHECKED,
    },
    {
      id: "philatlas-pagsanjan",
      name: philAtlas?.name ?? "PhilAtlas — Pagsanjan, Laguna",
      url: philAtlas?.url,
      authorityLabel: "Secondary reference",
      authorityVariant: "primary",
      covers: "2020 census cross-check and land area (27.40 km²)",
      note: "Secondary compilation of PSA census and geographic data. Always labeled as secondary and never treated as authoritative.",
      lastChecked: philAtlas?.accessedAt ?? LAST_CHECKED,
    },
    {
      id: "wikipedia-pagsanjan",
      name: wikipedia?.name ?? "Wikipedia — Pagsanjan",
      url: wikipedia?.url,
      authorityLabel: "Secondary reference",
      authorityVariant: "primary",
      covers: "2024 household count (11,404) and land area (26.36 km²)",
      note: "Secondary encyclopedic compilation citing the PSA 2024 census for households and reporting 26.36 km² land area. Verify against official PSA releases before formal citation.",
      lastChecked: wikipedia?.accessedAt ?? LAST_CHECKED,
    },
  ];

  const relatedSections = [
    {
      href: "/barangays",
      title: "Barangay directory",
      cta: "Browse barangays",
      count: `${barangays.length} barangays`,
      description:
        "Individual pages for all 16 barangays with PSGC codes, 2024 census populations, and PSA urban/rural tags.",
    },
    {
      href: "/transparency",
      title: "Transparency",
      cta: "Browse transparency records",
      count: `${transparencyRecords.length} verified disclosures`,
      description:
        "Verified municipal budgets, financial statements, and official governance PDFs with coverage status.",
    },
    {
      href: "/sources#open-data",
      title: "Sources & open data API",
      cta: "Browse source registry",
      count: `${sources.length} sources · 10 JSON feeds`,
      description:
        "Complete registry of official and secondary sources plus BetterPagsanjan's read-only /api/v1 JSON endpoints.",
    },
  ];

  const noticeLinks: CivicNoticeLink[] = [
    ...(psaProclamation?.url
      ? [
          {
            label: "2024 Census Proclamation (PDF)",
            href: psaProclamation.url,
            external: true,
          },
        ]
      : []),
    ...(dofIncome?.url
      ? [
          {
            label: "DOF DO 074-2024 (PDF p. 17)",
            href: dofIncome.url,
            external: true,
          },
        ]
      : []),
    {
      label: "Official municipal portal",
      href: site.officialWebsite,
      external: true,
    },
    { label: "Full source registry", href: "/sources" },
    { label: "JSON feed (/api/v1/statistics)", href: "/api/v1/statistics" },
  ];

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-3.5 sm:py-6">
          <div className="flex flex-col gap-1.5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div>
              <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
                Statistics
              </h1>
              <p className="mt-1 max-w-[66ch] text-sm leading-snug text-graphite sm:mt-2 sm:text-base sm:leading-relaxed">
                Verified census figures, all {barangays.length} barangays,
                conflicting sources, and unpublished data gaps for Pagsanjan,
                Laguna. Every number names its source and year.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs sm:text-sm lg:shrink-0 lg:flex-col lg:items-end">
              {psaProclamation?.url ? (
                <a
                  href={psaProclamation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                >
                  2024 Census Proclamation (PDF)
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
              ) : null}
              <p className="text-muted">Last reviewed {LAST_CHECKED}</p>
            </div>
          </div>

          {/* Pinned 4-figure municipal summary strip */}
          <dl
            aria-label="Pagsanjan headline statistics"
            className="mt-3 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:mt-5 lg:grid-cols-4"
          >
            <div className="border-r border-b border-line p-2.5 sm:p-4 lg:border-b-0 lg:px-5 lg:py-4">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-1.5">
                <dt className="text-xs font-semibold text-muted">
                  Population (2024)
                </dt>
                <Badge variant="success" className="px-2 py-0.5 text-xs">
                  <CheckCircle2 className="size-3" aria-hidden />
                  PSA
                </Badge>
              </div>
              <dd className="mt-1 font-display text-xl font-semibold tracking-tight text-ink tabular-nums sm:mt-1.5 sm:text-2xl lg:text-3xl">
                {pop2024Stat?.value ?? formatNumber(totalBarangayPop)}
              </dd>
              <dd className="mt-0.5 text-xs leading-snug text-muted tabular-nums sm:mt-1">
                {growthSince2020
                  ? `+${formatNumber(growthSince2020.diff)} (+${growthSince2020.pct.toFixed(1)}%) vs 2020`
                  : "2024 Census of Population"}
              </dd>
            </div>

            <div className="border-b border-line p-2.5 sm:p-4 lg:border-r lg:border-b-0 lg:px-5 lg:py-4">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-1.5">
                <dt className="text-xs font-semibold text-muted">
                  Households (2024)
                </dt>
                <Badge variant="primary" className="px-2 py-0.5 text-xs">
                  <Info className="size-3" aria-hidden />
                  Secondary
                </Badge>
              </div>
              <dd className="mt-1 font-display text-xl font-semibold tracking-tight text-ink tabular-nums sm:mt-1.5 sm:text-2xl lg:text-3xl">
                {householdsStat?.value ?? "—"}
              </dd>
              <dd className="mt-0.5 text-xs leading-snug text-muted tabular-nums sm:mt-1">
                Wikipedia · 2024 POPCEN
                {avgHouseholdSize ? ` (~${avgHouseholdSize}/hh)` : ""}
              </dd>
            </div>

            <div className="border-r border-line p-2.5 sm:p-4 lg:px-5 lg:py-4">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-1.5">
                <dt className="text-xs font-semibold text-muted">Barangays</dt>
                <Badge variant="success" className="px-2 py-0.5 text-xs">
                  <CheckCircle2 className="size-3" aria-hidden />
                  PSGC
                </Badge>
              </div>
              <dd className="mt-1 font-display text-xl font-semibold tracking-tight text-ink tabular-nums sm:mt-1.5 sm:text-2xl lg:text-3xl">
                {barangaysStat?.value ?? String(barangays.length)}
              </dd>
              <dd className="mt-0.5 text-xs leading-snug text-muted tabular-nums sm:mt-1">
                {urbanRural.urbanCount} urban · {urbanRural.ruralCount} rural
              </dd>
            </div>

            <div className="p-2.5 sm:p-4 lg:px-5 lg:py-4">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-1.5">
                <dt className="text-xs font-semibold text-muted">
                  Source conflicts
                </dt>
                <Badge variant="warning" className="px-2 py-0.5 text-xs">
                  <AlertTriangle className="size-3" aria-hidden />
                  {conflicts.length} flagged
                </Badge>
              </div>
              <dd className="mt-1 font-display text-xl font-semibold tracking-tight text-ink tabular-nums sm:mt-1.5 sm:text-2xl lg:text-3xl">
                {conflicts.length}{" "}
                {conflicts.length === 1 ? "figure" : "figures"}
              </dd>
              <dd className="mt-0.5 text-xs leading-snug text-muted sm:mt-1">
                Income class (2nd/3rd) · land area
              </dd>
            </div>
          </dl>
        </Container>
      </header>

      <StatisticsProfile
        trendPoints={trendPoints}
        municipalIndicators={municipalIndicators}
        barangayRows={barangayRows}
        urbanRural={urbanRural}
        conflicts={conflicts}
        householdCaveat={householdCaveat}
        coverageGaps={coverageGaps}
        sourceEntries={sourceEntries}
        lastChecked={LAST_CHECKED}
      />

      <section
        aria-labelledby="related-statistics-heading"
        className="border-t border-line bg-white py-10 sm:py-12 print:py-6"
      >
        <Container>
          <div className="print:hidden">
            <div className="max-w-[68ch]">
              <h2
                id="related-statistics-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Related civic data
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Explore individual barangay profiles, official financial
                disclosures, and BetterPagsanjan’s complete source registry.
              </p>
            </div>

            <ul className="mt-6 grid divide-y divide-line border-y border-line md:grid-cols-3 md:gap-x-8 md:divide-y-0">
              {relatedSections.map((item) => (
                <li key={item.href}>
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
                      <p className="mt-1.5 text-sm leading-relaxed text-graphite">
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
          </div>

          <CivicNotice
            className="mt-10 print:mt-0 print:break-inside-avoid print:border print:border-line"
            title="Independent civic reference"
            ariaLabel="Independence and data provenance"
            links={noticeLinks}
          >
            <p>
              BetterPagsanjan is an independent project and is not operated by
              the Municipality of Pagsanjan or the Philippine Statistics
              Authority. Official statistical releases remain the authority for
              formal citation; secondary figures and conflicting sources are
              labeled rather than merged. Last reviewed {LAST_CHECKED}.
            </p>
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
