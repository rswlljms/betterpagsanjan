"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { FinanceYears } from "@/components/civic/finance-years";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import type { TransparencyDocumentFormat } from "@/data/transparency/records";
import { cn } from "@/lib/utils";
import type { TransparencyCategory, TransparencyRecord } from "@/types/civic";

export interface TransparencyArea {
  id: TransparencyCategory;
  name: string;
  description: string;
  coverageNote: string;
}

export interface EnrichedTransparencyRecord extends TransparencyRecord {
  sourceName?: string;
  sourceOrganization?: string;
  documentFormat: TransparencyDocumentFormat | null;
  relatedLegislation?: {
    href: string;
    label: string;
  };
}

interface TransparencyFinderProps {
  areas: TransparencyArea[];
  records: EnrichedTransparencyRecord[];
  years: string[];
  officialWebsite: string;
}

function searchable(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

/**
 * URL-synced verified public records ledger: keyword search + category + year.
 * Mirrors the editorial sheet grammar of AnnouncementList so civic discovery
 * stays consistent across the platform. Unverified areas live in the compact
 * Disclosure Coverage ledger below rather than inflating the main feed with
 * empty boxes.
 */
export function TransparencyFinder({
  areas,
  records,
  years,
  officialWebsite,
}: TransparencyFinderProps) {
  const searchParams = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);

  const validCategories = useMemo(
    () => new Set<string>(areas.map((area) => area.id)),
    [areas],
  );
  const validYears = useMemo(() => new Set<string>(years), [years]);

  const queryParam = searchParams.get("q") ?? "";
  const rawCategory = searchParams.get("category") ?? "";
  const categoryParam = validCategories.has(rawCategory) ? rawCategory : "";
  const rawYear = searchParams.get("year") ?? "";
  const yearParam = validYears.has(rawYear) ? rawYear : "";

  const [query, setQuery] = useState(queryParam);
  const [category, setCategory] = useState(categoryParam);
  const [year, setYear] = useState(yearParam);

  useEffect(() => {
    setQuery(queryParam);
    setCategory(categoryParam);
    setYear(yearParam);
  }, [queryParam, categoryParam, yearParam]);

  function applyParams(next: { q: string; category: string; year: string }) {
    const url = new URL(window.location.href);
    if (next.q) url.searchParams.set("q", next.q);
    else url.searchParams.delete("q");
    if (next.category) url.searchParams.set("category", next.category);
    else url.searchParams.delete("category");
    if (next.year) url.searchParams.set("year", next.year);
    else url.searchParams.delete("year");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  function update(
    next: Partial<{ q: string; category: string; year: string }>,
  ) {
    const merged = {
      q: next.q ?? query,
      category: next.category ?? category,
      year: next.year ?? year,
    };
    setQuery(merged.q);
    setCategory(merged.category);
    setYear(merged.year);
    applyParams(merged);
  }

  const areaCounts = useMemo(() => {
    const counts = new Map<TransparencyCategory, number>();
    for (const area of areas) counts.set(area.id, 0);
    for (const record of records) {
      counts.set(record.category, (counts.get(record.category) ?? 0) + 1);
    }
    return counts;
  }, [areas, records]);

  const populatedAreaCount = useMemo(
    () => areas.filter((area) => (areaCounts.get(area.id) ?? 0) > 0).length,
    [areas, areaCounts],
  );

  const areaById = useMemo(
    () => new Map(areas.map((area) => [area.id, area])),
    [areas],
  );

  const filtering = query.trim() !== "" || category !== "" || year !== "";

  const visibleGroups = useMemo(() => {
    const words = searchable(query).trim().split(/\s+/).filter(Boolean);
    return areas
      .filter((area) => !category || area.id === category)
      .map((area) => {
        const matched = records.filter((record) => {
          if (record.category !== area.id) return false;
          if (year && record.year !== year) return false;
          if (words.length === 0) return true;
          const haystack = searchable(
            [
              record.title,
              record.description,
              area.name,
              record.year ?? "",
              record.sourceName ?? "",
              record.sourceOrganization ?? "",
              ...(record.keywords ?? []),
              record.relatedLegislation?.label ?? "",
            ].join(" "),
          );
          return words.every((word) => haystack.includes(word));
        });
        // Group the series by year. A single match keeps its full description and PDF.
        const annual = matched.filter((record) => record.municipalFinance);
        return {
          area,
          count: matched.length,
          annual: annual.length > 1 ? annual : [],
          records:
            annual.length > 1
              ? matched.filter((record) => !record.municipalFinance)
              : matched,
        };
      })
      .filter((group) => group.count > 0);
  }, [areas, records, query, category, year]);

  const matchCount = visibleGroups.reduce(
    (total, group) => total + group.count,
    0,
  );

  const selectedArea = category
    ? areaById.get(category as TransparencyCategory)
    : undefined;
  const procurementSelected =
    category === "procurement" ||
    (!category &&
      !matchCount &&
      /\b(philgeps|procurement|bids?|awards?|suppliers?|\d{6,8})\b/i.test(
        query,
      ));
  const procurementQuery = query
    .replace(/\b(philgeps|procurement|bids?|awards?|suppliers?)\b/gi, " ")
    .trim();
  const procurementParams = {
    ...(year && { year }),
    ...(procurementQuery && { q: procurementQuery }),
    ...(/\b(awards?|suppliers?)\b/i.test(query) && { view: "awards" }),
  };
  const isUnverifiedCategorySelected =
    Boolean(selectedArea) &&
    (areaCounts.get(selectedArea!.id) ?? 0) === 0 &&
    !query.trim() &&
    !year;
  const hasRestrictiveFilterWithQuery =
    query.trim() !== "" && (category !== "" || year !== "");

  return (
    <div>
      <div
        role="search"
        aria-label="Transparency records"
        className={cn(
          "grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[1fr_15rem_11rem]",
          (category || year) && "max-sm:[&>span]:col-span-2",
        )}
      >
        <label className="relative col-span-2 flex items-center md:col-span-1">
          <Search
            className="pointer-events-none absolute left-4 size-5 text-link"
            aria-hidden
          />
          <input
            ref={searchRef}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search transparency records"
            placeholder="Search transparency records…"
            value={query}
            onChange={(event) => update({ q: event.target.value })}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white pr-11 pl-12 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                update({ q: "" });
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-0.5 flex size-11 items-center justify-center rounded-lg text-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </label>

        <FilterSelect
          name="category"
          aria-label="Category"
          value={category}
          onChange={(event) => update({ category: event.target.value })}
          className="h-full w-full max-[380px]:pr-7"
        >
          <option value="">All areas</option>
          {areas.map((area) => {
            const count = areaCounts.get(area.id) ?? 0;
            return (
              <option key={area.id} value={area.id}>
                {area.id === "procurement"
                  ? "Procurement explorer"
                  : `${area.name} (${count})`}
              </option>
            );
          })}
        </FilterSelect>

        {years.length > 0 ? (
          <FilterSelect
            year
            name="year"
            aria-label="Year"
            value={year}
            onChange={(event) => update({ year: event.target.value })}
            className="h-full w-full max-[360px]:pr-7"
          >
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </FilterSelect>
        ) : null}
      </div>

      <div className="flex min-h-14 items-center justify-between gap-3 text-sm text-muted">
        <p role="status" aria-live="polite" className="tabular-nums">
          {procurementSelected ? (
            "PhilGEPS archive"
          ) : filtering ? (
            <>
              <span className="font-medium text-ink">
                {matchCount}{" "}
                {matchCount === 1 ? "matching record" : "matching records"}
              </span>
              {selectedArea ? ` in ${selectedArea.name}` : ""}
              {year ? ` · ${year}` : ""}
            </>
          ) : (
            <>
              <span className="font-medium text-ink">
                {records.length}{" "}
                {records.length === 1 ? "verified record" : "verified records"}
              </span>{" "}
              across {populatedAreaCount}{" "}
              {populatedAreaCount === 1 ? "category" : "categories"}
            </>
          )}
        </p>

        {filtering ? (
          <button
            type="button"
            className="min-h-11 shrink-0 font-semibold text-link hover:underline"
            onClick={() => {
              update({ q: "", category: "", year: "" });
              searchRef.current?.focus();
            }}
          >
            Clear all
          </button>
        ) : null}
      </div>

      {procurementSelected ? (
        <div className="border-t border-line py-5">
          <h3 className="text-lg">Procurement explorer</h3>
          <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-muted">
            {areaById.get("procurement")?.coverageNote}
          </p>
          <ButtonLink
            className="mt-3"
            prefetch={false}
            href={{
              pathname: "/transparency/procurement",
              query: procurementParams,
            }}
          >
            Explore bids and awards{" "}
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      ) : visibleGroups.length > 0 ? (
        <div>
          {visibleGroups.map(({ area, count, annual, records }) => (
            <section
              key={area.id}
              id={`category-${area.id}`}
              aria-labelledby={`heading-${area.id}`}
              className="grid items-start border-t border-slate-300 pt-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 sm:pt-0 lg:grid-cols-[16rem_minmax(0,1fr)]"
            >
              <div className="sm:py-5">
                <h2
                  id={`heading-${area.id}`}
                  className="text-base tracking-tight text-link sm:text-xl"
                >
                  {area.name}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {area.description}
                </p>
                <p className="mt-2 text-xs font-medium text-muted tabular-nums">
                  {count} {count === 1 ? "record" : "records"}
                </p>
              </div>

              <ul className="mt-3 divide-y divide-line sm:mt-0">
                {annual.length > 0 ? (
                  <li className="py-4 sm:py-5">
                    <FinanceYears reports={annual} />
                  </li>
                ) : null}
                {records.map((record) => {
                  const documentHref = record.documentUrl ?? record.sourceUrl;
                  const publisher =
                    record.sourceOrganization ?? record.sourceName;
                  return (
                    <li key={record.id} className="py-4 sm:py-5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                        <VerificationBadge verification={record.verification} />
                        {record.year ? (
                          <span className="font-semibold text-ink tabular-nums">
                            {record.year}
                          </span>
                        ) : null}
                        {publisher ? <span>{publisher}</span> : null}
                      </div>

                      <h3 className="mt-2 text-base leading-snug tracking-tight text-ink tabular-nums sm:text-lg">
                        <Link
                          href={`/transparency/${record.slug}`}
                          className="hover:text-link hover:underline"
                        >
                          {record.title}
                        </Link>
                      </h3>

                      <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-graphite">
                        {record.description}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                        {documentHref ? (
                          <a
                            href={documentHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                          >
                            {record.municipalFinance
                              ? "COA report via BetterGov.PH"
                              : record.verification.sourceId ===
                                  "pagsanjan-lgu-website"
                                ? "Archived document"
                                : "Original document"}
                            {record.documentFormat
                              ? ` (${record.documentFormat})`
                              : ""}
                            <span className="sr-only"> — {record.title}</span>
                            <ExternalLink
                              className="size-4 shrink-0"
                              aria-hidden
                            />
                          </a>
                        ) : null}

                        {record.relatedLegislation ? (
                          <Link
                            href={record.relatedLegislation.href}
                            className="inline-flex min-h-11 items-center gap-1 font-medium text-ink hover:text-link hover:underline"
                          >
                            {record.relatedLegislation.label}
                            <ArrowRight
                              className="size-4 shrink-0 text-muted"
                              aria-hidden
                            />
                          </Link>
                        ) : null}

                        <Link
                          href={`/transparency/${record.slug}`}
                          className="inline-flex min-h-11 items-center font-medium text-muted hover:text-link hover:underline"
                        >
                          Record details
                          <span className="sr-only"> for {record.title}</span>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : isUnverifiedCategorySelected && selectedArea ? (
        <EmptyState
          className="mt-2"
          icon={Clock}
          title={`No verified ${selectedArea.name.toLowerCase()} records yet`}
          description={`${selectedArea.coverageNote} BetterPagsanjan never estimates or invents missing municipal records.`}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => update({ category: "" })}
              >
                Show all verified records
              </Button>
              <a
                href={officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-link hover:underline"
              >
                Check official municipal portal
                <ExternalLink className="size-4" aria-hidden />
              </a>
            </div>
          }
        />
      ) : (
        <EmptyState
          className="mt-2"
          icon={SearchX}
          title="No matching transparency records"
          description="Try another keyword, select a different category or year, or clear the active filters."
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              {hasRestrictiveFilterWithQuery ? (
                <Button
                  variant="primary"
                  onClick={() => update({ category: "", year: "" })}
                >
                  Search all categories &amp; years
                </Button>
              ) : null}
              <Button
                variant="secondary"
                onClick={() => {
                  update({ q: "", category: "", year: "" });
                  searchRef.current?.focus();
                }}
              >
                Clear all filters
              </Button>
            </div>
          }
        />
      )}
    </div>
  );
}
