"use client";

import { FilterSelect } from "@/components/ui/filter-select";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { LegislativeCard } from "@/components/civic/legislative-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LegislativeDocument } from "@/types/civic";

interface LegislativeFinderProps {
  documents: LegislativeDocument[];
  years: string[];
  topics: string[];
  documentType: "ordinance" | "resolution";
}

/**
 * URL-synced legislative finder: keyword search + year + topic filters.
 * Mirrors the ServiceFinder pattern so legislative search feels familiar.
 * Works with zero records (honest empty state) and scales when records arrive.
 */
export function LegislativeFinder({
  documents,
  years,
  topics,
  documentType,
}: LegislativeFinderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [year, setYear] = useState(searchParams.get("year") ?? "");
  const [topic, setTopic] = useState(searchParams.get("topic") ?? "");

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setYear(searchParams.get("year") ?? "");
    setTopic(searchParams.get("topic") ?? "");
  }, [searchParams]);

  function applyParams(next: { q: string; year: string; topic: string }) {
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.year) params.set("year", next.year);
    if (next.topic) params.set("topic", next.topic);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function update(next: Partial<{ q: string; year: string; topic: string }>) {
    const merged = {
      q: next.q ?? query,
      year: next.year ?? year,
      topic: next.topic ?? topic,
    };
    setQuery(merged.q);
    setYear(merged.year);
    setTopic(merged.topic);
    applyParams(merged);
  }

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return documents.filter((doc) => {
      if (year && doc.year !== year) return false;
      if (topic && !(doc.topics ?? []).includes(topic)) return false;
      if (terms.length === 0) return true;
      const haystack = [
        doc.title,
        doc.shortTitle ?? "",
        doc.summary,
        doc.number ?? "",
        ...(doc.topics ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [documents, query, year, topic]);

  const isOrdinance = documentType === "ordinance";
  const label = isOrdinance ? "ordinances" : "resolutions";

  // No verified records yet — honest empty state, filters hidden.
  if (documents.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={`The ${documentType} index is not yet available`}
        description="BetterPagsanjan has not yet collected verified legislative documents for Pagsanjan, and this platform does not invent government records. When the index launches, it will include year, document number, and keyword search — shareable via URL."
      />
    );
  }

  return (
    <div>
      <div
        className={
          isOrdinance
            ? "grid grid-cols-2 gap-3 md:grid-cols-[1fr_10rem_15rem]"
            : undefined
        }
      >
        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className={
            isOrdinance
              ? "col-span-2 flex md:col-span-1"
              : "flex max-w-xl gap-2"
          }
        >
          <label htmlFor={`${documentType}-search`} className="sr-only">
            Search {label}
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id={`${documentType}-search`}
              name="q"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(event) => update({ q: event.target.value })}
              placeholder={
                isOrdinance
                  ? "Search by keyword or number"
                  : `Search ${label} by keyword or number…`
              }
              className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-9 pr-10 text-base [&::-webkit-search-cancel-button]:hidden text-slate-900 placeholder:text-muted focus:border-primary-500"
            />
            {query ? (
              <button
                type="button"
                onClick={() => update({ q: "" })}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="size-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </form>

        {years.length > 0 || topics.length > 0 ? (
          <div
            className={
              isOrdinance
                ? "contents"
                : "mt-4 flex flex-wrap items-center gap-2"
            }
          >
            <label
              htmlFor={`${documentType}-year`}
              className={
                isOrdinance ? "sr-only" : "text-sm font-medium text-slate-700"
              }
            >
              Year
            </label>
            <FilterSelect
              year
              className={isOrdinance ? "w-full" : undefined}
              id={`${documentType}-year`}
              value={year}
              onChange={(event) => update({ year: event.target.value })}
            >
              <option value="">All years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </FilterSelect>
            {isOrdinance ? (
              <FilterSelect
                aria-label="Filter by topic"
                className="w-full capitalize"
                value={topic}
                onChange={(event) => update({ topic: event.target.value })}
              >
                <option value="">All topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </FilterSelect>
            ) : topics.length > 0 ? (
              <>
                <span className="sr-only" id={`${documentType}-topic-label`}>
                  Filter by topic
                </span>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-labelledby={`${documentType}-topic-label`}
                >
                  {topics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => update({ topic: topic === t ? "" : t })}
                      aria-pressed={topic === t}
                      className={cn(
                        "min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors",
                        topic === t
                          ? "border-primary-700 bg-primary-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400",
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-sm text-muted">
        <p aria-live="polite" className="font-semibold text-ink">
          {filtered.length === 1
            ? `1 ${documentType} found`
            : `${filtered.length} ${label} found`}
        </p>
        {isOrdinance && (
          <p>BetterPagsanjan shortened the titles and added topic labels.</p>
        )}
      </div>
      {filtered.length > 0 ? (
        <ul
          className={
            isOrdinance
              ? "mt-2 divide-y divide-line border-y border-line"
              : "mt-4 grid list-none gap-4 sm:grid-cols-2"
          }
        >
          {filtered.map((doc) => (
            <li key={doc.id} className="h-full">
              <LegislativeCard document={doc} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-4"
          icon={SearchX}
          title={`No ${label} match your search`}
          description="Try different words or clear the filters."
          action={
            <Button
              variant="secondary"
              onClick={() =>
                update({
                  q: isOrdinance && (year || topic) ? query : "",
                  year: "",
                  topic: "",
                })
              }
            >
              {isOrdinance && !year && !topic
                ? "Clear search"
                : "Clear filters"}
            </Button>
          }
        />
      )}
    </div>
  );
}
