"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Landmark,
  PenLine,
  Scale,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { sources } from "@/data/sources";
import { searchSources } from "@/lib/search-match";
import type { SourceRecord, SourceType } from "@/types/civic";

const sourceTypes: Record<
  SourceType,
  { label: string; variant: BadgeVariant; icon: LucideIcon }
> = {
  government: { label: "Government", variant: "success", icon: Landmark },
  statute: { label: "Statute", variant: "primary", icon: Scale },
  reference: {
    label: "Secondary reference",
    variant: "neutral",
    icon: BookOpen,
  },
  original: { label: "Original content", variant: "accent", icon: PenLine },
};

const typeOptions = Object.entries(sourceTypes).map(([value, { label }]) => ({
  value,
  label,
  count: sources.filter((source) => source.sourceType === value).length,
}));

function SourceRow({ source }: { source: SourceRecord }) {
  const { label, variant, icon: Icon } = sourceTypes[source.sourceType];
  return (
    <li className="grid items-start gap-x-6 gap-y-2 py-4 [overflow-wrap:anywhere] sm:px-3 sm:py-5 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex items-start gap-3 sm:gap-4">
        <Icon
          className="size-5 shrink-0 text-link sm:size-6"
          strokeWidth={1.8}
          aria-hidden
        />
        <div className="min-w-0">
          <h3 className="text-base leading-snug tracking-tight sm:text-lg">
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="-mt-3 inline-block min-h-11 pt-3 text-link hover:underline"
              >
                {source.name}
                <ExternalLink
                  className="ml-1.5 inline-block size-4 align-[-0.1em]"
                  aria-hidden
                />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              source.name
            )}
          </h3>
          {source.organization && (
            <p className="mt-1.5 text-sm text-muted">{source.organization}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted sm:pl-10 md:row-span-2 md:flex-col md:items-end md:pl-0">
        <Badge variant={variant}>{label}</Badge>
        <span className="tabular-nums">
          {source.accessedAt
            ? `Last checked ${source.accessedAt}`
            : "Review date unavailable"}
        </span>
      </div>
      {source.description && (
        <p className="max-w-[74ch] text-sm leading-relaxed text-graphite sm:ml-10">
          {source.description}
        </p>
      )}
    </li>
  );
}

export function SourceDirectory() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function readFilters() {
      const params = new URLSearchParams(window.location.search);
      const selected = params.get("type") ?? "";
      setQuery(params.get("q") ?? "");
      setType(Object.hasOwn(sourceTypes, selected) ? selected : "");
    }

    readFilters();
    window.addEventListener("popstate", readFilters);
    return () => window.removeEventListener("popstate", readFilters);
  }, []);

  function update(q: string, sourceType: string) {
    setQuery(q);
    setType(sourceType);
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (sourceType) url.searchParams.set("type", sourceType);
    else url.searchParams.delete("type");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  const matches = searchSources(sources, query);
  const visible = type
    ? matches.filter((source) => source.sourceType === type)
    : matches;
  const hiddenByType = matches.length > 0 && !visible.length;
  const filtering = query !== "" || type !== "";

  return (
    <section id="source-registry" aria-labelledby="registry-heading">
      <h2 id="registry-heading" className="sr-only">
        Source registry
      </h2>
      <div
        role="search"
        aria-label="Source registry"
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem] [@media(scripting:none)]:hidden"
      >
        <div className="relative min-w-0">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-link"
          />
          <input
            id="source-search"
            ref={input}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search sources by name, publisher or topic"
            placeholder="Source, publisher or topic…"
            value={query}
            onChange={(event) => update(event.target.value, type)}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white px-11 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                update("", type);
                input.current?.focus();
              }}
              className="absolute top-0 right-0 grid size-12 place-items-center rounded-lg text-muted hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <FilterSelect
          name="type"
          aria-label="Filter by source type"
          className="min-h-12 w-full"
          value={type}
          onChange={(event) => update(query, event.target.value)}
        >
          <option value="">All source types</option>
          {typeOptions.map(({ value, label, count }) => (
            <option key={value} value={value}>
              {label} ({count})
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className="flex min-h-14 items-center justify-between gap-3 text-sm">
        <p role="status" className="text-muted tabular-nums">
          <span className="font-semibold text-ink">{visible.length}</span>{" "}
          {filtering
            ? `of ${sources.length} sources`
            : `sources across ${typeOptions.length} types`}
        </p>
        {filtering && (
          <button
            type="button"
            className="min-h-11 font-semibold text-link hover:underline"
            onClick={() => {
              update("", "");
              input.current?.focus();
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {visible.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {visible.map((source) => (
            <SourceRow key={source.id} source={source} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={SearchX}
          title={
            hiddenByType
              ? "No matches for this source type"
              : "No matching sources"
          }
          description={
            hiddenByType
              ? "Other source types match your search."
              : "Try a shorter name, an agency acronym, or a different topic."
          }
          action={
            <Button
              variant="secondary"
              onClick={() => {
                update(hiddenByType ? query : "", "");
                input.current?.focus();
              }}
            >
              {hiddenByType
                ? "Search all source types"
                : "Clear search and filters"}
            </Button>
          }
        />
      )}
    </section>
  );
}
