"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

interface FilterOption {
  id: string;
  label: string;
}

// Keep keystrokes local. Updating browser history avoids a route fetch for each character.
export function useCivicSearch(
  param: "category" | "type",
  options: FilterOption[],
) {
  const params = useSearchParams();
  const queryParam = params.get("q") ?? "";
  const filterParam =
    options.find((option) => option.id === params.get(param))?.id ?? "";
  const [query, setQuery] = useState(queryParam);
  const [filter, setFilter] = useState(filterParam);

  useEffect(() => {
    setQuery(queryParam);
    setFilter(filterParam);
  }, [queryParam, filterParam]);

  function update(q: string, value: string) {
    setQuery(q);
    setFilter(value);
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (value) url.searchParams.set(param, value);
    else url.searchParams.delete(param);
    window.history.replaceState(null, "", url);
  }

  return { query, filter, param, options, update };
}

export function SearchControls({
  search,
  count,
  placeholder,
}: {
  search: ReturnType<typeof useCivicSearch>;
  count: string;
  placeholder: string;
}) {
  const { query, filter, param, options, update } = search;
  const input = useRef<HTMLInputElement>(null);
  const services = param === "category";
  const label = services ? "Search services" : "Search BetterPagsanjan";
  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={(event) => event.preventDefault()}
      className="max-w-3xl"
    >
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted"
        />
        <input
          ref={input}
          id={services ? "service-search" : "site-search"}
          aria-label={label}
          type="search"
          name="q"
          value={query}
          onChange={(event) => update(event.target.value, filter)}
          autoComplete="off"
          placeholder={placeholder}
          className="min-h-12 w-full rounded-lg border border-slate-500 bg-white px-11 text-base text-ink placeholder:text-muted"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            className="absolute right-0.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface"
            onClick={() => {
              update("", filter);
              input.current?.focus();
            }}
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p role="status" className="text-sm text-muted">
          {count}
        </p>
        <label className="flex max-w-full items-center gap-2 text-sm font-medium">
          <span className="max-[360px]:sr-only">
            Filter<span className="sr-only"> by {param}</span>
          </span>
          <select
            className="min-h-11 min-w-0 rounded-lg border border-slate-500 bg-white px-2 text-base text-ink"
            value={filter}
            name={param}
            onChange={(event) => update(query, event.target.value)}
          >
            <option value="">
              {services ? "All categories" : "All types"}
            </option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </form>
  );
}
