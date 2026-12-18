"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Map,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { findBarangays } from "@/data/barangays/barangays";
import type { ProjectedBarangay } from "@/lib/pagsanjan-map";
import { cn } from "@/lib/utils";

// Label ends of the leader lines in the local map's 500-unit projection.
const labelPositions: Record<string, [number, number]> = {
  anibong: [207, 429],
  "barangay-i": [322, 39],
  "barangay-ii": [123, 8],
  binan: [25, 100],
  buboy: [2, 316],
  cabanbanan: [35, 247],
  calusiche: [10, 152],
  dingin: [195, 387],
  lambac: [322, 218],
  layugan: [104, 351],
  magdapio: [328, 83],
  maulawin: [324, 124],
  pinagsanjan: [325, 170],
  sabang: [15, 197],
  sampaloc: [56, 46],
  "san-isidro": [294, 3],
};

export function BarangayDirectory({
  boundaries,
}: {
  boundaries: ProjectedBarangay[];
}) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { results, hiddenByFilter } = findBarangays(query, area);
  const visible = new Set(results.map((item) => item.slug));

  function highlight(slug: string) {
    return {
      onPointerEnter: () => setActive(slug),
      onPointerLeave: () => setActive(null),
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
              type="search"
              aria-label="Search by barangay name or PSGC code"
              placeholder="Name or PSGC code"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-500 pr-10 pl-10 text-base text-ink placeholder:text-muted hover:border-link [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear barangay search"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
                className="absolute top-0 right-0 grid size-11 place-items-center rounded-lg text-muted hover:text-ink"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <FilterSelect
            aria-label="Filter by urban or rural classification"
            value={area}
            onChange={(event) => setArea(event.target.value)}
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
                  if (!hiddenByFilter) setQuery("");
                  setArea("");
                  input.current?.focus();
                }}
              >
                {hiddenByFilter ? "Show all areas" : "Clear search and filters"}
              </Button>
            }
          />
        )}
      </section>

      <section
        id="barangay-map"
        aria-labelledby="map-title"
        className="rounded-xl border border-line max-[360px]:-mx-3 lg:top-24 lg:[@media(min-height:700px)]:sticky"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-2 sm:px-5">
          <h2 id="map-title" className="text-lg tracking-tight">
            Barangay map
          </h2>
          <Link
            href="/map"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
          >
            Civic map <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="border-y border-line bg-surface py-3">
          <svg
            viewBox="-115 -20 600 525"
            role="group"
            aria-label="Barangay boundaries in Pagsanjan"
            className="mx-auto block w-full max-w-lg text-[22px] font-semibold min-[400px]:text-[20px] min-[480px]:text-[17px]"
          >
            {boundaries.map(({ slug, name, path, centroid, urbanRural }) => {
              if (!visible.has(slug)) {
                return (
                  <path
                    key={slug}
                    d={path}
                    fillRule="evenodd"
                    strokeWidth="2"
                    className="fill-line stroke-white"
                  />
                );
              }
              const [x, y] = labelPositions[slug] ?? [centroid.x, centroid.y];
              const left = x < centroid.x;
              const selected = active === slug;
              return (
                <a
                  key={slug}
                  href={`/barangays/${slug}`}
                  aria-label={name}
                  {...highlight(slug)}
                  className="group"
                >
                  <path
                    d={path}
                    fillRule="evenodd"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    className={cn(
                      urbanRural === "Urban" ? "fill-link" : "fill-primary-300",
                      "stroke-white",
                      selected && "fill-gold stroke-ink",
                    )}
                  />
                  <text
                    x={x + (left ? -6 : 6)}
                    y={y}
                    dy="0.35em"
                    textAnchor={left ? "end" : "start"}
                    className={cn(
                      "fill-primary-800 group-hover:underline group-focus-visible:underline",
                      selected && "underline",
                    )}
                  >
                    {name.replace(
                      /^Barangay (II?) \(Poblacion\)$/,
                      "Poblacion $1",
                    )}
                  </text>
                </a>
              );
            })}
            {/* Draw leaders above neighboring polygons without intercepting clicks. */}
            <g pointerEvents="none" aria-hidden>
              {boundaries.map(({ slug, centroid }) => {
                if (!visible.has(slug) || !labelPositions[slug]) return null;
                const [x, y] = labelPositions[slug];
                const line = `M${centroid.x} ${centroid.y} L${x} ${y}`;
                return (
                  <g key={slug}>
                    <path d={line} strokeWidth="3" className="stroke-white" />
                    <path
                      d={line}
                      strokeWidth="1.25"
                      className="stroke-muted"
                    />
                    <circle
                      cx={centroid.x}
                      cy={centroid.y}
                      r="4"
                      strokeWidth="1.6"
                      className="fill-primary-800 stroke-white"
                    />
                  </g>
                );
              })}
            </g>
          </svg>
          <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
            {["Urban", "Rural"].map((kind) => (
              <span key={kind} className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn(
                    "size-3 rounded-sm",
                    kind === "Urban" ? "bg-link" : "bg-primary-300",
                  )}
                />
                {kind} (
                {results.filter((item) => item.urbanRural === kind).length})
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-3 text-xs text-muted">
          <span>
            Approximate boundaries ·{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="text-link underline"
            >
              © OpenStreetMap contributors
            </a>
          </span>
          <a
            href="#directory"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline lg:hidden"
          >
            Back to list <ArrowUp className="size-4" aria-hidden />
          </a>
        </div>
      </section>
    </div>
  );
}
