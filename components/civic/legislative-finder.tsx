"use client";

import { FilterSelect } from "@/components/ui/filter-select";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { LegislativeCard } from "@/components/civic/legislative-card";
import { Button } from "@/components/ui/button";
import {
  foldAccents,
  isDocumentNumber,
  matchesDocumentNumber,
} from "@/lib/search-match";
import type {
  LegislativeDocument,
  LegislativeDocumentType,
} from "@/types/civic";

interface LegislativeFinderProps {
  documents: LegislativeDocument[];
  years: string[];
  topics: string[];
  documentType: LegislativeDocumentType;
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
  const searchParams = useSearchParams();

  const validYears = useMemo(() => new Set<string>(years), [years]);
  const validTopics = useMemo(() => new Set<string>(topics), [topics]);

  const queryParam = searchParams.get("q") ?? "";
  const rawYear = searchParams.get("year") ?? "";
  const yearParam = validYears.has(rawYear) ? rawYear : "";
  const rawTopic = searchParams.get("topic") ?? "";
  const topicParam = validTopics.has(rawTopic) ? rawTopic : "";

  const [query, setQuery] = useState(queryParam);
  const [year, setYear] = useState(yearParam);
  const [topic, setTopic] = useState(topicParam);

  useEffect(() => {
    setQuery(queryParam);
    setYear(yearParam);
    setTopic(topicParam);
  }, [queryParam, yearParam, topicParam]);

  function applyParams(next: { q: string; year: string; topic: string }) {
    const url = new URL(window.location.href);
    if (next.q) url.searchParams.set("q", next.q);
    else url.searchParams.delete("q");
    if (next.year) url.searchParams.set("year", next.year);
    else url.searchParams.delete("year");
    if (next.topic) url.searchParams.set("topic", next.topic);
    else url.searchParams.delete("topic");
    url.hash = "";
    window.history.replaceState(null, "", url);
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
    const terms = foldAccents(query).trim().split(/\s+/).filter(Boolean);
    const number = terms.find(isDocumentNumber);
    const matches = documents.filter((doc) => {
      if (year && doc.year !== year) return false;
      if (topic && !(doc.topics ?? []).includes(topic)) return false;
      if (terms.length === 0) return true;
      const haystack = foldAccents(
        [
          doc.title,
          doc.shortTitle ?? "",
          doc.summary,
          doc.number ?? "",
          ...(doc.topics ?? []),
        ].join(" "),
      );
      return terms.every((term) =>
        isDocumentNumber(term)
          ? matchesDocumentNumber(haystack, term)
          : haystack.includes(term),
      );
    });
    if (number)
      matches.sort(
        (a, b) =>
          Number(matchesDocumentNumber(b.number ?? "", number)) -
          Number(matchesDocumentNumber(a.number ?? "", number)),
      );
    return matches;
  }, [documents, query, year, topic]);

  const label = `${documentType}s`;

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
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_10rem_15rem]">
        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="col-span-2 flex md:col-span-1"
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
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="Search by keyword or number…"
              className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-9 pr-10 text-base [&::-webkit-search-cancel-button]:hidden text-slate-900 placeholder:text-muted focus-visible:border-primary-500"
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
          <>
            <label htmlFor={`${documentType}-year`} className="sr-only">
              Year
            </label>
            <FilterSelect
              year
              name="year"
              className="w-full"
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
            <FilterSelect
              name="topic"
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
          </>
        ) : null}
      </div>
      <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-sm text-muted">
        <p aria-live="polite" className="font-semibold text-ink">
          {filtered.length === 1
            ? `1 ${documentType} found`
            : `${filtered.length} ${label} found`}
        </p>
        <p>BetterPagsanjan shortened the titles and added topic labels.</p>
      </div>
      {filtered.length > 0 ? (
        <ul className="mt-2 divide-y divide-line border-y border-line">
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
                  q: year || topic ? query : "",
                  year: "",
                  topic: "",
                })
              }
            >
              {!year && !topic ? "Clear search" : "Clear filters"}
            </Button>
          }
        />
      )}
    </div>
  );
}
