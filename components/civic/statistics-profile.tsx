"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  ExternalLink,
  Info,
  LayoutList,
  Printer,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import {
  PopulationTrend,
  type TrendPoint,
} from "@/components/civic/population-trend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FilterSelect } from "@/components/ui/filter-select";
import { cn } from "@/lib/utils";
import type { SourceType } from "@/types/civic";

export type StatisticsSectionId =
  "overview" | "barangays" | "conflicts" | "sources";

export interface EnrichedStatistic {
  id: string;
  label: string;
  value: string;
  context?: string;
  year?: string;
  sourceId: string;
  sourceName: string;
  sourceUrl?: string;
  sourceType: SourceType;
  note?: string;
  status: "verified" | "secondary" | "conflict";
}

export interface BarangayStatRow {
  id: string;
  slug: string;
  name: string;
  psgcCode: string;
  population2024: number;
  sharePct: number;
  urbanRural: "Urban" | "Rural";
  description?: string;
}

export interface UrbanRuralSummary {
  totalPopulation: number;
  urbanCount: number;
  urbanPopulation: number;
  urbanPct: number;
  ruralCount: number;
  ruralPopulation: number;
  ruralPct: number;
  largest: BarangayStatRow;
  smallest: BarangayStatRow;
}

export interface ConflictSourceEntry {
  value: string;
  sourceName: string;
  sourceUrl?: string;
  authority: string;
  detail: string;
}

export interface SourceConflictItem {
  id: string;
  title: string;
  summaryRange: string;
  entries: ConflictSourceEntry[];
  guidance: string;
}

export interface CoverageGapItem {
  id: string;
  topic: string;
  status: "not-yet-available" | "tracked-elsewhere";
  statusLabel: string;
  explanation: string;
  href?: string;
  ctaLabel?: string;
}

export interface StatisticsSourceEntry {
  id: string;
  name: string;
  organization?: string;
  url?: string;
  authorityLabel: string;
  authorityVariant: "success" | "primary";
  covers: string;
  note: string;
  lastChecked: string;
}

interface StatisticsProfileProps {
  trendPoints: TrendPoint[];
  municipalIndicators: EnrichedStatistic[];
  barangayRows: BarangayStatRow[];
  urbanRural: UrbanRuralSummary;
  conflicts: SourceConflictItem[];
  householdCaveat: {
    value: string;
    sourceName: string;
    sourceUrl?: string;
    note: string;
  };
  coverageGaps: CoverageGapItem[];
  sourceEntries: StatisticsSourceEntry[];
  lastChecked: string;
}

type BarangaySortKey = "pop-desc" | "pop-asc" | "name-asc" | "psgc-asc";

const TABS: { id: StatisticsSectionId; label: string }[] = [
  { id: "overview", label: "Overview & trend" },
  { id: "barangays", label: "16 Barangays" },
  { id: "conflicts", label: "Conflicts & gaps" },
  { id: "sources", label: "Sources & API" },
];

const VALID_TABS = new Set<StatisticsSectionId>(TABS.map((t) => t.id));

function searchable(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-PH");
}

function StatusBadge({ status }: { status: EnrichedStatistic["status"] }) {
  if (status === "conflict") {
    return (
      <Badge variant="warning">
        <AlertTriangle className="size-3.5" aria-hidden />
        Conflict
      </Badge>
    );
  }
  if (status === "secondary") {
    return (
      <Badge variant="primary">
        <Info className="size-3.5" aria-hidden />
        Secondary
      </Badge>
    );
  }
  return (
    <Badge variant="success">
      <CheckCircle2 className="size-3.5" aria-hidden />
      PSA verified
    </Badge>
  );
}

/**
 * Interactive sectioned statistical reference profile for Pagsanjan.
 *
 * Renders all four sections in static HTML (`hidden print:block` on inactive
 * tabs) so printing, screen readers in View-all mode, and search indexing always
 * receive the complete dataset without a loading skeleton flash.
 */
export function StatisticsProfile({
  trendPoints,
  municipalIndicators,
  barangayRows,
  urbanRural,
  conflicts,
  householdCaveat,
  coverageGaps,
  sourceEntries,
  lastChecked,
}: StatisticsProfileProps) {
  const [activeTab, setActiveTab] = useState<StatisticsSectionId>("overview");
  const [showAll, setShowAll] = useState(false);

  const [barangayQuery, setBarangayQuery] = useState("");
  const [classification, setClassification] = useState<"" | "Urban" | "Rural">(
    "",
  );
  const [sortBy, setSortBy] = useState<BarangaySortKey>("pop-desc");

  const tabBarRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<
    Record<StatisticsSectionId, HTMLButtonElement | null>
  >({
    overview: null,
    barangays: null,
    conflicts: null,
    sources: null,
  });
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const section = params.get("section");
    if (section === "all") {
      setShowAll(true);
    } else if (section && VALID_TABS.has(section as StatisticsSectionId)) {
      setActiveTab(section as StatisticsSectionId);
      setShowAll(false);
    }
    const qParam = params.get("q") ?? "";
    const classParam = params.get("class") ?? "";
    const sortParam = params.get("sort") ?? "";
    if (qParam) setBarangayQuery(qParam);
    if (classParam === "Urban" || classParam === "Rural") {
      setClassification(classParam);
    }
    if (
      sortParam === "pop-desc" ||
      sortParam === "pop-asc" ||
      sortParam === "name-asc" ||
      sortParam === "psgc-asc"
    ) {
      setSortBy(sortParam);
    }
  }, []);

  function updateBarangayFilters(next: {
    query?: string;
    classification?: "" | "Urban" | "Rural";
    sortBy?: BarangaySortKey;
  }) {
    const nextQuery = next.query ?? barangayQuery;
    const nextClass = next.classification ?? classification;
    const nextSort = next.sortBy ?? sortBy;
    setBarangayQuery(nextQuery);
    setClassification(nextClass);
    setSortBy(nextSort);
    const url = new URL(window.location.href);
    if (nextQuery) url.searchParams.set("q", nextQuery);
    else url.searchParams.delete("q");
    if (nextClass) url.searchParams.set("class", nextClass);
    else url.searchParams.delete("class");
    if (nextSort !== "pop-desc") url.searchParams.set("sort", nextSort);
    else url.searchParams.delete("sort");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }

  useEffect(() => {
    if (showAll) return;
    const list = tabListRef.current;
    const activeButton = tabButtonRefs.current[activeTab];
    if (!list || !activeButton || list.scrollWidth <= list.clientWidth) return;

    const inset = 16;
    const btnLeft = activeButton.offsetLeft;
    const btnRight = btnLeft + activeButton.offsetWidth;
    if (btnRight + inset > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = btnRight + inset - list.clientWidth;
    } else if (btnLeft - inset < list.scrollLeft) {
      list.scrollLeft = Math.max(0, btnLeft - inset);
    }
  }, [activeTab, showAll]);

  function syncUrl(nextSection: StatisticsSectionId | "all") {
    const url = new URL(window.location.href);
    if (nextSection === "overview") {
      url.searchParams.delete("section");
    } else {
      url.searchParams.set("section", nextSection);
    }
    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, "", next);
  }

  function scrollBehavior(): ScrollBehavior {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
  }

  function scrollToPanel(section: StatisticsSectionId) {
    const target = document.getElementById(`panel-${section}`);
    if (target) {
      target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
  }

  function selectTab(
    tab: StatisticsSectionId,
    options?: { scrollToBar?: boolean },
  ) {
    setActiveTab(tab);
    setShowAll(false);
    syncUrl(tab);
    if (options?.scrollToBar && tabBarRef.current) {
      tabBarRef.current.scrollIntoView({
        behavior: scrollBehavior(),
        block: "start",
      });
    }
  }

  function navigateToSection(section: StatisticsSectionId) {
    if (showAll) {
      scrollToPanel(section);
    } else {
      selectTab(section, { scrollToBar: true });
    }
  }

  function toggleShowAll() {
    if (showAll) {
      setShowAll(false);
      syncUrl(activeTab);
    } else {
      setShowAll(true);
      syncUrl("all");
    }
  }

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = TABS[nextIndex].id;
      selectTab(nextTab);
      tabButtonRefs.current[nextTab]?.focus();
    }
  }

  const maxBarangayPop = useMemo(
    () => Math.max(...barangayRows.map((row) => row.population2024), 1),
    [barangayRows],
  );

  const filteredBarangays = useMemo(() => {
    const needle = searchable(barangayQuery.trim());
    const matched = barangayRows.filter((row) => {
      if (classification && row.urbanRural !== classification) return false;
      if (!needle) return true;
      const haystack = searchable(
        `${row.name} ${row.psgcCode} ${row.urbanRural} ${row.description ?? ""}`,
      );
      return haystack.includes(needle);
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === "pop-desc") return b.population2024 - a.population2024;
      if (sortBy === "pop-asc") return a.population2024 - b.population2024;
      if (sortBy === "psgc-asc") return a.psgcCode.localeCompare(b.psgcCode);
      return a.name.localeCompare(b.name, "en-PH");
    });
    return sorted;
  }, [barangayRows, barangayQuery, classification, sortBy]);

  const filteredPopSum = useMemo(
    () => filteredBarangays.reduce((sum, row) => sum + row.population2024, 0),
    [filteredBarangays],
  );

  const filteredSharePct =
    urbanRural.totalPopulation > 0
      ? (filteredPopSum / urbanRural.totalPopulation) * 100
      : 0;

  const isBarangayFiltered =
    barangayQuery.trim() !== "" || classification !== "";

  const isVisible = (section: StatisticsSectionId) =>
    showAll || activeTab === section;

  return (
    <div className="bg-white">
      {/* Section tab navigation bar */}
      <div
        ref={tabBarRef}
        className="border-b border-line bg-white print:hidden"
      >
        <Container className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <div
            ref={tabListRef}
            role={showAll ? "group" : "tablist"}
            aria-label="Statistics sections"
            className="relative -mx-4 flex flex-nowrap items-center gap-x-5 overflow-x-auto overscroll-x-contain border-b border-line px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:gap-x-7 lg:border-b-0 lg:px-0"
          >
            {TABS.map((tab, index) => {
              const selected = !showAll && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabButtonRefs.current[tab.id] = el;
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role={showAll ? undefined : "tab"}
                  aria-selected={showAll ? undefined : selected}
                  aria-controls={showAll ? undefined : `panel-${tab.id}`}
                  tabIndex={showAll ? 0 : selected ? 0 : -1}
                  onClick={() =>
                    showAll ? scrollToPanel(tab.id) : selectTab(tab.id)
                  }
                  onKeyDown={
                    showAll
                      ? undefined
                      : (event) => handleTabKeyDown(event, index)
                  }
                  className={cn(
                    "relative inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-[3px] px-0.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors lg:py-3.5",
                    selected
                      ? "border-link text-link"
                      : "border-transparent text-muted hover:text-ink",
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.id === "conflicts" ? (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-xs leading-none font-semibold tabular-nums",
                        selected
                          ? "bg-primary-50 text-link"
                          : "bg-amber-100 text-amber-950",
                      )}
                    >
                      {conflicts.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 py-1.5 lg:py-2">
            <button
              type="button"
              aria-pressed={showAll}
              onClick={toggleShowAll}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-semibold whitespace-nowrap transition-colors lg:gap-2 lg:px-3",
                showAll
                  ? "border-link bg-primary-50 text-link"
                  : "border-line bg-white text-link hover:border-link hover:bg-primary-50/40",
              )}
            >
              <LayoutList className="size-4 shrink-0" aria-hidden />
              {showAll ? "Showing all" : "View all sections"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-sm font-medium text-graphite whitespace-nowrap transition-colors hover:border-muted hover:text-ink lg:px-3"
              title="Print complete statistical profile"
            >
              <Printer className="size-4 shrink-0 text-muted" aria-hidden />
              <span>Print</span>
            </button>
          </div>
        </Container>
      </div>

      {showAll ? (
        <div className="border-b border-line bg-bp-info-banner-bg print:hidden">
          <Container className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm text-graphite">
            <p>
              Showing all four sections in one continuous reference sheet — jump
              to a section above or return to tabs.
            </p>
            <button
              type="button"
              onClick={() => selectTab(activeTab)}
              className="inline-flex min-h-11 items-center font-semibold text-link hover:underline"
            >
              Return to tabs
            </button>
          </Container>
        </div>
      ) : null}

      <Container className="pt-4 pb-8 sm:py-8">
        {/* ——— PANEL 1: OVERVIEW & TREND ——— */}
        <div
          id="panel-overview"
          role={showAll ? undefined : "tabpanel"}
          aria-labelledby={showAll ? undefined : "tab-overview"}
          className={cn(
            !isVisible("overview") && "hidden print:block",
            showAll && "pb-12 border-b border-line",
          )}
        >
          <div
            id="overview-lead"
            className="grid gap-8 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] lg:items-start lg:gap-10"
          >
            <PopulationTrend
              points={trendPoints}
              embedded
              sourceCaption={`Source: PSA via PSGC Q2_2024 snapshot mirror (Pagsanjan, 0403419000) · Last checked ${lastChecked}.`}
            />

            <div className="space-y-5">
              {/* Urban & Rural distribution panel */}
              <section
                aria-labelledby="urban-rural-heading"
                className="rounded-xl border border-line bg-white p-5 sm:p-6"
              >
                <h2
                  id="urban-rural-heading"
                  className="text-lg tracking-tight text-ink sm:text-xl"
                >
                  Urban &amp; rural distribution (2024)
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  PSA urban and rural classification across all{" "}
                  {barangayRows.length} barangays.
                </p>

                <div
                  aria-hidden="true"
                  className="mt-4 flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full bg-primary-700"
                    style={{ width: `${urbanRural.urbanPct}%` }}
                  />
                  <div
                    className="h-full bg-primary-300"
                    style={{ width: `${urbanRural.ruralPct}%` }}
                  />
                </div>

                <dl className="mt-3.5 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary-700"
                    />
                    <div>
                      <dt className="font-medium text-ink">
                        Urban ({urbanRural.urbanCount} barangays)
                      </dt>
                      <dd className="text-graphite tabular-nums">
                        {formatNumber(urbanRural.urbanPopulation)} (
                        {urbanRural.urbanPct.toFixed(1)}%)
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary-300"
                    />
                    <div>
                      <dt className="font-medium text-ink">
                        Rural ({urbanRural.ruralCount} barangays)
                      </dt>
                      <dd className="text-graphite tabular-nums">
                        {formatNumber(urbanRural.ruralPopulation)} (
                        {urbanRural.ruralPct.toFixed(1)}%)
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-4 grid grid-cols-1 gap-2 border-t border-line pt-3 sm:grid-cols-2 sm:gap-3">
                  <Link
                    href={`/barangays/${urbanRural.largest.slug}`}
                    className="group -mx-2 block rounded-lg px-2 py-1.5 transition-colors hover:bg-surface"
                  >
                    <p className="text-xs font-medium text-muted">
                      Largest barangay
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-link group-hover:underline">
                      {urbanRural.largest.name}
                    </p>
                    <p className="text-xs text-graphite tabular-nums">
                      {formatNumber(urbanRural.largest.population2024)} (
                      {urbanRural.largest.sharePct.toFixed(1)}%) ·{" "}
                      {urbanRural.largest.urbanRural}
                    </p>
                  </Link>
                  <Link
                    href={`/barangays/${urbanRural.smallest.slug}`}
                    className="group -mx-2 block rounded-lg px-2 py-1.5 transition-colors hover:bg-surface"
                  >
                    <p className="text-xs font-medium text-muted">
                      Smallest barangay
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-link group-hover:underline">
                      {urbanRural.smallest.name}
                    </p>
                    <p className="text-xs text-graphite tabular-nums">
                      {formatNumber(urbanRural.smallest.population2024)} (
                      {urbanRural.smallest.sharePct.toFixed(1)}%) ·{" "}
                      {urbanRural.smallest.urbanRural}
                    </p>
                  </Link>
                </div>

                <div className="mt-2.5 border-t border-line pt-1.5 print:hidden">
                  <button
                    type="button"
                    onClick={() => navigateToSection("barangays")}
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                  >
                    Inspect all {barangayRows.length} barangays
                    <ArrowRight className="size-4 shrink-0" aria-hidden />
                  </button>
                </div>
              </section>

              {/* Source conflicts summary callout */}
              <aside
                aria-labelledby="overview-conflicts-heading"
                className="rounded-xl border border-amber-300 bg-amber-50 p-5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 size-5 shrink-0 text-amber-800"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <h2
                      id="overview-conflicts-heading"
                      className="text-base font-semibold text-amber-950 sm:text-lg"
                    >
                      {conflicts.length} figures conflict across sources
                    </h2>
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-amber-900">
                      {conflicts.map((conflict) => (
                        <li key={conflict.id}>
                          <strong className="font-semibold text-amber-950">
                            {conflict.title}:
                          </strong>{" "}
                          {conflict.summaryRange}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => navigateToSection("conflicts")}
                      className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 text-left text-sm font-semibold text-amber-950 underline hover:decoration-2 print:hidden"
                    >
                      <span>Compare sources &amp; review data gaps</span>
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* Complete Municipal Indicators Ledger */}
          <section
            aria-labelledby="municipal-indicators-heading"
            className="mt-10 border-t border-line pt-8"
          >
            <div className="max-w-[68ch]">
              <h2
                id="municipal-indicators-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Municipal profile figures
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                All verified and cross-checked municipal indicators in the
                BetterPagsanjan dataset, with source authority and year shown
                inline.
              </p>
            </div>

            <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-white">
              {municipalIndicators.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-2.5 p-4 sm:px-5 sm:py-4 lg:grid-cols-[15rem_14rem_9.5rem_minmax(0,1fr)] lg:items-start lg:gap-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {item.label}
                    </p>
                    {item.context ? (
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">
                        {item.context}
                      </p>
                    ) : null}
                  </div>

                  <p className="font-display text-lg font-semibold text-ink tabular-nums">
                    {item.value}
                  </p>

                  <div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="text-xs leading-relaxed text-graphite">
                    <p className="font-medium text-ink">
                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link hover:underline"
                        >
                          {item.sourceName}
                          <ExternalLink
                            className="ml-1 inline-block size-3.5 align-[-0.15em]"
                            aria-hidden
                          />
                        </a>
                      ) : (
                        item.sourceName
                      )}
                      {item.year ? (
                        <span className="font-normal text-muted tabular-nums">
                          {" "}
                          · {item.year}
                        </span>
                      ) : null}
                    </p>
                    {item.note ? (
                      <p className="mt-1 text-muted">{item.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ——— PANEL 2: 16 BARANGAYS ——— */}
        <section
          id="panel-barangays"
          role={showAll ? undefined : "tabpanel"}
          aria-labelledby={showAll ? "barangays-heading" : "tab-barangays"}
          className={cn(
            !isVisible("barangays") && "hidden print:block",
            showAll && "pt-10 pb-12 border-b border-line",
            "print:mt-8 print:border-t print:border-line print:pt-8",
          )}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[68ch]">
              <h2
                id="barangays-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Per-barangay 2024 census population
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                PSA 2024 POPCEN counts, urban/rural tags, and 10-digit PSGC
                codes for all {barangayRows.length} barangays. The individual
                counts total{" "}
                <strong className="font-semibold text-ink tabular-nums">
                  {formatNumber(urbanRural.totalPopulation)}
                </strong>
                , matching the official municipal total.
              </p>
            </div>
            <Link
              href="/barangays"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-link hover:underline print:hidden"
            >
              Barangay directory
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </div>

          {/* Search, Classification, and Sort toolbar */}
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_14.5rem] print:hidden">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <label htmlFor="barangay-stat-search" className="sr-only">
                Search barangay name or PSGC code
              </label>
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              />
              <input
                ref={searchInputRef}
                id="barangay-stat-search"
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={barangayQuery}
                onChange={(event) =>
                  updateBarangayFilters({ query: event.target.value })
                }
                placeholder="Search barangay or PSGC code…"
                className="min-h-11 w-full rounded-lg border border-slate-500 bg-white py-2 pr-11 pl-10 text-base text-ink transition-colors placeholder:text-muted hover:border-link focus-visible:border-link focus-visible:outline-2 focus-visible:outline-ink"
              />
              {barangayQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    updateBarangayFilters({ query: "" });
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear barangay search"
                  className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              ) : null}
            </div>

            <FilterSelect
              name="classification"
              aria-label="Filter by urban or rural classification"
              value={classification}
              onChange={(event) =>
                updateBarangayFilters({
                  classification: event.target.value as "" | "Urban" | "Rural",
                })
              }
              className="w-full"
            >
              <option value="">All classes ({barangayRows.length})</option>
              <option value="Urban">Urban ({urbanRural.urbanCount})</option>
              <option value="Rural">Rural ({urbanRural.ruralCount})</option>
            </FilterSelect>

            <span className="relative inline-flex w-full min-w-0 max-w-full items-center">
              <ArrowUpDown
                aria-hidden
                className="pointer-events-none absolute left-3 z-10 size-4 text-link"
              />
              <select
                name="sort"
                aria-label="Sort barangays"
                value={sortBy}
                onChange={(event) =>
                  updateBarangayFilters({
                    sortBy: event.target.value as BarangaySortKey,
                  })
                }
                className={cn(
                  "civic-select min-h-11 w-full min-w-0 max-w-full appearance-none rounded-lg border border-slate-500 bg-white pr-8 pl-9 text-base font-medium text-ink transition-colors hover:border-link focus-visible:outline-link sm:[@media(pointer:fine)]:text-sm",
                  sortBy !== "pop-desc" &&
                    "border-link bg-primary-50 text-link",
                )}
              >
                <option value="pop-desc">Population: largest first</option>
                <option value="pop-asc">Population: smallest first</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="psgc-asc">PSGC code</option>
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute right-3 size-4 transition-transform"
              />
            </span>
          </div>

          {/* Live result summary & active filter clear */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <p aria-live="polite" className="tabular-nums">
              Showing{" "}
              <strong className="font-semibold text-ink">
                {filteredBarangays.length}
              </strong>{" "}
              of {barangayRows.length} barangays ·{" "}
              <strong className="font-semibold text-ink">
                {formatNumber(filteredPopSum)}
              </strong>{" "}
              residents ({filteredSharePct.toFixed(1)}% of Pagsanjan)
            </p>
            {isBarangayFiltered ? (
              <div className="flex flex-wrap items-center gap-3 print:hidden">
                {classification && barangayQuery ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateBarangayFilters({ classification: "" })
                    }
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
                  >
                    Show all classes for &ldquo;{barangayQuery.trim()}&rdquo;
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() =>
                    updateBarangayFilters({ query: "", classification: "" })
                  }
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : null}
          </div>

          {filteredBarangays.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={SearchX}
                title="No matching barangays"
                description={
                  classification && barangayQuery
                    ? `No ${classification.toLowerCase()} barangays matched “${barangayQuery.trim()}”. Try clearing the classification filter while keeping your search.`
                    : `No barangays matched “${barangayQuery.trim()}”. Search by barangay name (such as Biñan or Magdapio) or 10-digit PSGC code.`
                }
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    {classification && barangayQuery ? (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          updateBarangayFilters({ classification: "" })
                        }
                      >
                        Keep search, show all classes
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() =>
                        updateBarangayFilters({ query: "", classification: "" })
                      }
                    >
                      Reset filters
                    </Button>
                  </div>
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop & tablet structured table */}
              <div className="mt-4 hidden overflow-x-auto overscroll-x-contain rounded-xl border border-line bg-white md:block print:block">
                <table className="w-full text-sm">
                  <caption className="sr-only">
                    2024 census population, urban or rural classification, share
                    of municipal total, and PSGC codes for Pagsanjan barangays
                  </caption>
                  <thead>
                    <tr className="border-b border-line bg-surface text-left">
                      <th
                        scope="col"
                        className="w-12 py-3 pl-4 text-xs font-semibold text-muted"
                      >
                        #
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-muted"
                      >
                        Barangay
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-muted"
                      >
                        PSGC code
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-xs font-semibold text-muted"
                      >
                        Classification
                      </th>
                      <th
                        scope="col"
                        className="w-52 px-4 py-3 text-xs font-semibold text-muted"
                      >
                        Relative size
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-right text-xs font-semibold text-muted"
                      >
                        2024 Pop.
                      </th>
                      <th
                        scope="col"
                        className="py-3 pr-5 pl-3 text-right text-xs font-semibold text-muted"
                      >
                        Share
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredBarangays.map((row, index) => {
                      const barWidth = Math.max(
                        (row.population2024 / maxBarangayPop) * 100,
                        4,
                      );
                      return (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-surface/70"
                        >
                          <td className="py-3 pl-4 text-xs text-muted tabular-nums">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3">
                            <Link
                              href={`/barangays/${row.slug}`}
                              className="font-semibold text-link hover:underline"
                            >
                              {row.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                            {row.psgcCode}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                row.urbanRural === "Urban"
                                  ? "primary"
                                  : "neutral"
                              }
                            >
                              {row.urbanRural}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div
                              aria-hidden="true"
                              className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                            >
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  row.urbanRural === "Urban"
                                    ? "bg-primary-700"
                                    : "bg-muted",
                                )}
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-ink tabular-nums whitespace-nowrap">
                            {formatNumber(row.population2024)}
                          </td>
                          <td className="py-3 pr-5 pl-3 text-right text-graphite tabular-nums whitespace-nowrap">
                            {row.sharePct.toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-line bg-surface font-semibold text-ink">
                      <td colSpan={5} className="px-4 py-3 text-xs">
                        {isBarangayFiltered
                          ? `Subtotal (${filteredBarangays.length} shown)`
                          : `Municipal total (${barangayRows.length} barangays)`}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        {formatNumber(filteredPopSum)}
                      </td>
                      <td className="py-3 pr-5 pl-3 text-right tabular-nums whitespace-nowrap">
                        {filteredSharePct.toFixed(1)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Mobile rule-divided stacked list (zero horizontal table scroll) */}
              <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white md:hidden print:hidden">
                {filteredBarangays.map((row, index) => {
                  const barWidth = Math.max(
                    (row.population2024 / maxBarangayPop) * 100,
                    4,
                  );
                  return (
                    <li key={row.id}>
                      <Link
                        href={`/barangays/${row.slug}`}
                        className="group block p-3.5 transition-colors hover:bg-surface/70"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="text-xs text-muted tabular-nums">
                              {index + 1}.
                            </span>
                            <span className="font-semibold text-link group-hover:underline">
                              {row.name}
                            </span>
                          </div>
                          <span className="shrink-0 font-display text-base font-semibold text-ink tabular-nums">
                            {formatNumber(row.population2024)}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                          <Badge
                            variant={
                              row.urbanRural === "Urban" ? "primary" : "neutral"
                            }
                          >
                            {row.urbanRural}
                          </Badge>
                          <span className="font-mono tabular-nums">
                            PSGC {row.psgcCode}
                          </span>
                          <span className="tabular-nums">
                            {row.sharePct.toFixed(1)}% of town
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                        >
                          <div
                            className={cn(
                              "h-full rounded-full",
                              row.urbanRural === "Urban"
                                ? "bg-primary-700"
                                : "bg-muted",
                            )}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
                <li className="flex items-center justify-between gap-3 bg-surface px-4 py-3 text-sm font-semibold text-ink">
                  <span>
                    {isBarangayFiltered
                      ? `Subtotal (${filteredBarangays.length} shown)`
                      : `Municipal total (${barangayRows.length})`}
                  </span>
                  <span className="tabular-nums">
                    {formatNumber(filteredPopSum)} (
                    {filteredSharePct.toFixed(1)}
                    %)
                  </span>
                </li>
              </ul>
            </>
          )}
        </section>

        {/* ——— PANEL 3: CONFLICTS & DATA GAPS ——— */}
        <div
          id="panel-conflicts"
          role={showAll ? undefined : "tabpanel"}
          aria-labelledby={showAll ? undefined : "tab-conflicts"}
          className={cn(
            !isVisible("conflicts") && "hidden print:block",
            showAll && "pt-10 pb-12 border-b border-line",
            "print:mt-8 print:border-t print:border-line print:pt-8",
          )}
        >
          <section aria-labelledby="conflicts-heading">
            <div className="max-w-[68ch]">
              <h2
                id="conflicts-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Conflicting figures across sources
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Where official or secondary sources disagree on a figure for
                Pagsanjan, every reported value is displayed side by side
                instead of picking one or silently averaging them.
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {conflicts.map((conflict) => (
                <article
                  key={conflict.id}
                  className="overflow-hidden rounded-xl border border-amber-300 bg-white print:break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className="size-4 shrink-0 text-amber-800"
                        aria-hidden
                      />
                      <h3 className="text-base font-semibold text-amber-950">
                        {conflict.title}
                      </h3>
                    </div>
                    <Badge variant="warning">Conflicting sources</Badge>
                  </div>

                  <ul
                    className={cn(
                      "grid divide-y divide-line md:divide-x md:divide-y-0",
                      conflict.entries.length === 3
                        ? "md:grid-cols-3"
                        : "md:grid-cols-2",
                    )}
                  >
                    {conflict.entries.map((entry) => (
                      <li key={entry.sourceName} className="p-5">
                        <p className="font-display text-2xl font-semibold text-ink tabular-nums">
                          {entry.value}
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-ink">
                          {entry.sourceUrl ? (
                            <a
                              href={entry.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-link hover:underline"
                            >
                              {entry.sourceName}
                              <ExternalLink
                                className="ml-1 inline-block size-3.5 align-[-0.15em]"
                                aria-hidden
                              />
                            </a>
                          ) : (
                            entry.sourceName
                          )}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-muted">
                          {entry.authority}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-graphite">
                          {entry.detail}
                        </p>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-line bg-surface px-5 py-3 text-xs leading-relaxed text-graphite">
                    <strong className="font-semibold text-ink">
                      Verification guidance:
                    </strong>{" "}
                    {conflict.guidance}
                  </div>
                </article>
              ))}
            </div>

            {/* Secondary-source caveat for Households */}
            <aside
              aria-labelledby="household-caveat-heading"
              className="mt-6 rounded-xl bg-bp-info-banner-bg p-5"
            >
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-link"
                  aria-hidden
                />
                <div className="min-w-0 max-w-[68ch] text-sm leading-relaxed text-graphite">
                  <h3
                    id="household-caveat-heading"
                    className="font-display text-base font-semibold text-ink"
                  >
                    Secondary-source caveat: Households ({householdCaveat.value}
                    )
                  </h3>
                  <p className="mt-1">{householdCaveat.note}</p>
                  {householdCaveat.sourceUrl ? (
                    <a
                      href={householdCaveat.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                    >
                      {householdCaveat.sourceName}
                      <ExternalLink className="size-4 shrink-0" aria-hidden />
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          </section>

          {/* Statistical coverage gaps */}
          <section
            aria-labelledby="coverage-gaps-heading"
            className="mt-10 border-t border-line pt-8"
          >
            <div className="max-w-[68ch]">
              <h2
                id="coverage-gaps-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Statistical coverage gaps
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Indicators that citizens and researchers often look for, listed
                honestly when no verified municipal figure for Pagsanjan is
                available yet. Nothing here is estimated.
              </p>
            </div>

            <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-white">
              {coverageGaps.map((gap) => (
                <li
                  key={gap.id}
                  className="grid gap-3 p-4 sm:px-5 sm:py-4 lg:grid-cols-[15rem_11.5rem_minmax(0,1fr)_auto] lg:items-start lg:gap-6"
                >
                  <h3 className="text-base leading-snug text-ink">
                    {gap.topic}
                  </h3>
                  <div className="lg:pt-0.5">
                    {gap.status === "tracked-elsewhere" ? (
                      <Badge variant="success">
                        <BadgeCheck className="size-3.5" aria-hidden />
                        {gap.statusLabel}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">
                        <Clock className="size-3.5" aria-hidden />
                        {gap.statusLabel}
                      </Badge>
                    )}
                  </div>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-graphite">
                    {gap.explanation}
                  </p>
                  <div className="lg:text-right">
                    {gap.href && gap.ctaLabel ? (
                      <Link
                        href={gap.href}
                        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline"
                      >
                        {gap.ctaLabel}
                        <ArrowRight className="size-4 shrink-0" aria-hidden />
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ——— PANEL 4: SOURCES & OPEN DATA API ——— */}
        <section
          id="panel-sources"
          role={showAll ? undefined : "tabpanel"}
          aria-labelledby={showAll ? "sources-heading" : "tab-sources"}
          className={cn(
            !isVisible("sources") && "hidden print:block",
            showAll && "pt-10",
            "print:mt-8 print:border-t print:border-line print:pt-8",
          )}
        >
          <div className="max-w-[68ch]">
            <h2
              id="sources-heading"
              className="text-xl tracking-tight text-ink sm:text-2xl"
            >
              Sources &amp; citation notes
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Every statistic on this page traces back to one of the five
              sources below. Authoritative government releases are separated
              from mirrors and secondary compilations so you can verify before
              formal citation.
            </p>
          </div>

          <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
            {sourceEntries.map((entry) => (
              <li
                key={entry.id}
                className="grid gap-3 p-4 sm:px-6 sm:py-5 lg:grid-cols-[17rem_13.5rem_minmax(0,1fr)] lg:items-start lg:gap-6"
              >
                <div>
                  {entry.url ? (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block py-1 font-display text-base leading-snug font-semibold text-link hover:underline"
                    >
                      {entry.name}
                      <ExternalLink
                        className="ml-1.5 inline-block size-3.5 align-[-0.12em]"
                        aria-hidden
                      />
                    </a>
                  ) : (
                    <p className="font-display text-base leading-snug font-semibold text-ink">
                      {entry.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    {entry.organization ? `${entry.organization} · ` : ""}
                    Last checked {entry.lastChecked}
                  </p>
                </div>

                <div className="lg:pt-1">
                  <Badge
                    variant={entry.authorityVariant}
                    className="whitespace-nowrap"
                  >
                    {entry.authorityVariant === "success" ? (
                      <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
                    ) : (
                      <Info className="size-3.5 shrink-0" aria-hidden />
                    )}
                    {entry.authorityLabel}
                  </Badge>
                </div>

                <div className="max-w-[65ch] space-y-1.5 text-sm leading-relaxed text-graphite">
                  <p className="font-medium text-ink">
                    Figures cited: {entry.covers}
                  </p>
                  <p className="text-muted">{entry.note}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Read-only JSON open data feed */}
          <div className="mt-6 rounded-xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-[66ch]">
                <div className="flex items-center gap-2">
                  <Code2 className="size-4 shrink-0 text-link" aria-hidden />
                  <h3 className="text-base font-semibold text-ink">
                    Machine-readable JSON endpoints
                  </h3>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-graphite">
                  Researchers and developers can query BetterPagsanjan’s
                  independent read-only JSON feeds with source IDs and review
                  dates intact. This is a BetterPagsanjan project feed, not an
                  official municipal or PSA API.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href="/api/v1/statistics"
                    className="inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-3.5 font-mono text-xs font-semibold text-link hover:border-link hover:underline"
                  >
                    GET /api/v1/statistics
                  </a>
                  <a
                    href="/api/v1/barangays"
                    className="inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-3.5 font-mono text-xs font-semibold text-link hover:border-link hover:underline"
                  >
                    GET /api/v1/barangays
                  </a>
                </div>
              </div>
              <Link
                href="/sources#open-data"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-link hover:underline"
              >
                All open-data endpoints
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
