"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronRight, Map, Search, SearchX, X } from "lucide-react";
import { BarangayMap } from "@/components/civic/barangay-map";
import { EmptyState } from "@/components/civic/empty-state";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { findBarangays } from "@/data/barangays/barangays";
import type { ProjectedBarangay } from "@/lib/pagsanjan-map";
import { cn } from "@/lib/utils";

export function BarangayDirectory({
  boundaries,
}: {
  boundaries: ProjectedBarangay[];
}) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q") ?? "";
    const areaParam = params.get("area") ?? "";
    if (qParam) setQuery(qParam);
    if (areaParam === "Urban" || areaParam === "Rural") setArea(areaParam);
  }, []);

  function updateFilters(next: { query?: string; area?: string }) {
    const nextQuery = next.query ?? query;
    const nextArea = next.area ?? area;
    setQuery(nextQuery);
    setArea(nextArea);
    const url = new URL(window.location.href);
    if (nextQuery) url.searchParams.set("q", nextQuery);
    else url.searchParams.delete("q");
    if (nextArea) url.searchParams.set("area", nextArea);
    else url.searchParams.delete("area");
    window.history.replaceState(null, "", url);
  }

  const { results, hiddenByFilter } = findBarangays(query, area);

  function highlight(slug: string) {
    return {
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        setActive(slug);
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        setActive(null);
      },
      onFocus: () => setActive(slug),
      onBlur: () => setActive(null),
    };
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-12">
      <section id="directory" aria-label="Barangay directory">
        <div
          role="search"
          aria-label="Barangays"
          className="grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto] lg:grid-cols-[minmax(0,1fr)_11rem]"
        >
          <div className="relative col-span-2 min-w-0 sm:col-span-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
            />
            <input
              ref={input}
              name="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Search by barangay name or PSGC code"
              placeholder="Name or PSGC code…"
              value={query}
              onChange={(event) => updateFilters({ query: event.target.value })}
              className="min-h-11 w-full rounded-lg border border-slate-500 pr-10 pl-10 text-base text-ink placeholder:text-muted hover:border-link [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear barangay search"
                onClick={() => {
                  updateFilters({ query: "" });
                  input.current?.focus();
                }}
                className="absolute top-0 right-0 grid size-11 place-items-center rounded-lg text-muted hover:text-ink"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <FilterSelect
            name="area"
            aria-label="Filter by urban or rural classification"
            value={area}
            onChange={(event) => updateFilters({ area: event.target.value })}
            className="w-full"
          >
            <option value="">All areas</option>
            <option>Urban</option>
            <option>Rural</option>
          </FilterSelect>
          <a
            href="#barangay-map"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline lg:hidden"
          >
            <Map aria-hidden className="size-4" /> View map
          </a>
        </div>
        <div className="mt-4 flex min-h-11 items-center justify-between gap-2 text-sm">
          <h2
            aria-live="polite"
            className="font-sans font-semibold tabular-nums"
          >
            {results.length} {results.length === 1 ? "barangay" : "barangays"}
          </h2>
          <span className="pr-6 text-muted sm:pr-10">2024 population</span>
        </div>
        {results.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {results.map(
              ({ name, slug, psgcCode, population2024, urbanRural }) => (
                <li key={slug}>
                  <Link
                    href={`/barangays/${slug}`}
                    prefetch={false}
                    {...highlight(slug)}
                    className={cn(
                      "group grid min-h-16 grid-cols-[1fr_auto_auto] items-center gap-x-2 gap-y-0.5 py-3 hover:bg-primary-50 focus-visible:bg-primary-50 sm:grid-cols-[1fr_6rem_6rem_auto] sm:gap-x-4 sm:px-2",
                      active === slug && "bg-primary-50",
                    )}
                  >
                    <span className="font-semibold text-link group-hover:underline sm:text-lg">
                      {name}
                    </span>
                    <span className="col-start-1 row-start-2 text-xs text-muted tabular-nums sm:text-sm">
                      {psgcCode && <>PSGC {psgcCode}</>}
                      <span className="sm:hidden"> · {urbanRural}</span>
                    </span>
                    <span className="hidden items-center gap-2 text-sm sm:row-span-2 sm:flex">
                      <span
                        aria-hidden
                        className={cn(
                          "size-2.5 rounded-sm",
                          urbanRural === "Urban" ? "bg-link" : "bg-primary-300",
                        )}
                      />
                      {urbanRural}
                    </span>
                    <span className="row-span-2 text-right font-medium tabular-nums">
                      <span className="sr-only">2024 population </span>
                      {population2024?.toLocaleString("en-PH") ?? "Unavailable"}
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="row-span-2 size-4 text-link"
                    />
                  </Link>
                </li>
              ),
            )}
          </ul>
        ) : (
          <EmptyState
            icon={SearchX}
            title={
              hiddenByFilter
                ? "No matches in this area"
                : "No matching barangays"
            }
            description={
              hiddenByFilter
                ? "Your search matches a different classification."
                : "Try a shorter name or check the PSGC code."
            }
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  updateFilters({
                    query: hiddenByFilter ? query : "",
                    area: "",
                  });
                  input.current?.focus();
                }}
              >
                {hiddenByFilter ? "Show all areas" : "Clear search and filters"}
              </Button>
            }
          />
        )}
      </section>

      <BarangayMap
        boundaries={boundaries}
        directory={{ results, active, highlight }}
      />
    </div>
  );
}
