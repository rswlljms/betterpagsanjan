"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  PhoneCall,
  Search,
  SearchX,
  Siren,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  nationalHotline,
  verifiedEmergencyContacts,
} from "@/data/emergency/contacts";
import { isEmergencyQuery } from "@/lib/ask";
import type { SearchRecord, SearchResultType } from "@/lib/search";
import { highlightSegments, searchRecords } from "@/lib/search-match";
import { cn } from "@/lib/utils";

interface SiteSearchProps {
  records: SearchRecord[];
}

interface TypeConfig {
  id: SearchResultType;
  label: string;
  singular: string;
  description: string;
  badgeVariant: BadgeVariant;
}

const typeConfigs: TypeConfig[] = [
  {
    id: "service",
    label: "Services",
    singular: "Service",
    description: "Permits, certificates, taxes and assistance guides.",
    badgeVariant: "primary",
  },
  {
    id: "office",
    label: "Offices",
    singular: "Office",
    description: "Municipal departments, functions and office contacts.",
    badgeVariant: "accent",
  },
  {
    id: "barangay",
    label: "Barangays",
    singular: "Barangay",
    description: "PSGC profiles, 2024 census figures and boundary maps.",
    badgeVariant: "success",
  },
  {
    id: "legislative",
    label: "Legislative",
    singular: "Legislative",
    description: "Indexed Sangguniang Bayan ordinances and resolutions.",
    badgeVariant: "primary",
  },
  {
    id: "project",
    label: "Projects",
    singular: "Project",
    description: "DPWH contracts and national GAA appropriations.",
    badgeVariant: "warning",
  },
  {
    id: "transparency",
    label: "Transparency",
    singular: "Transparency",
    description: "COA reports, Citizen’s Charter, budgets and PhilGEPS.",
    badgeVariant: "neutral",
  },
  {
    id: "location",
    label: "Locations",
    singular: "Location",
    description: "Verified civic facilities and public map pins.",
    badgeVariant: "success",
  },
  {
    id: "consultation",
    label: "Consultations",
    singular: "Consultation",
    description: "Public consultation notices and participation details.",
    badgeVariant: "accent",
  },
  {
    id: "page",
    label: "Pages & updates",
    singular: "Page",
    description: "Municipal updates, directories, guides and reporting info.",
    badgeVariant: "neutral",
  },
];

const typeById = new Map<SearchResultType, TypeConfig>(
  typeConfigs.map((config) => [config.id, config]),
);

const popularSearches = [
  "Business permit",
  "Birth certificate",
  "Barangay clearance",
  "Real property tax",
  "Emergency",
];

const exampleQuestions = [
  {
    query: "Saan magbabayad ng amilyar?",
    hint: "Tagalog lookup for real property tax and Municipal Treasurer",
  },
  {
    query: "How do I renew a business permit?",
    hint: "Plain-language question for annual business permit renewal",
  },
  {
    query: "COA 2025",
    hint: "Audited 2025 municipal revenue, expenses and balance sheet",
  },
  {
    query: "Barangay Binan",
    hint: "Accent-tolerant search for Barangay Biñan and related records",
  },
];

const BATCH_SIZE = 15;

const emergencyHotlines = [
  verifiedEmergencyContacts.find((contact) => contact.id === "mdrrmo-opcen"),
  verifiedEmergencyContacts.find((contact) => contact.id === "bfp-pagsanjan"),
].filter((contact): contact is NonNullable<typeof contact> => Boolean(contact));

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const segments = highlightSegments(text, query);
  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark
            key={index}
            className="rounded-[3px] bg-[#ffdf83]/75 px-0.5 text-ink"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}

/**
 * URL-synced site-wide civic search aligned with BetterPagsanjan's editorial
 * ledger pages (`/transparency`, `/government`, `/announcements`, `/projects`).
 * Typing and keyboard navigation update at 0ms (no sluggish input animation);
 * pointer press and hover micro-interactions use `--ease-out` under 180ms.
 */
export function SiteSearch({ records }: SiteSearchProps) {
  const router = useRouter();
  const params = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const queryParam = params.get("q") ?? "";
  const rawType = params.get("type") ?? "";
  const typeParam = typeById.has(rawType as SearchResultType) ? rawType : "";
  const statusParam = params.get("status") === "verified" ? "verified" : "";

  const [query, setQuery] = useState(queryParam);
  const [type, setType] = useState(typeParam);
  const [status, setStatus] = useState(statusParam);
  const [shown, setShown] = useState(BATCH_SIZE);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    setQuery(queryParam);
    setType(typeParam);
    setStatus(statusParam);
    setShown(BATCH_SIZE);
    setActiveIndex(-1);
  }, [queryParam, typeParam, statusParam]);

  function update(next: { q?: string; type?: string; status?: string }) {
    const merged = {
      q: next.q ?? query,
      type: next.type ?? type,
      status: next.status ?? status,
    };
    setQuery(merged.q);
    setType(merged.type);
    setStatus(merged.status);
    setShown(BATCH_SIZE);
    setActiveIndex(-1);

    const url = new URL(window.location.href);
    if (merged.q) url.searchParams.set("q", merged.q);
    else url.searchParams.delete("q");
    if (merged.type) url.searchParams.set("type", merged.type);
    else url.searchParams.delete("type");
    if (merged.status) url.searchParams.set("status", merged.status);
    else url.searchParams.delete("status");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  const trimmed = query.trim();
  const filtering = Boolean(trimmed || type || status);
  const emergencyActive = Boolean(trimmed && isEmergencyQuery(trimmed));

  // Total counts per type across the entire index (for browse mode & idle view).
  const totalByType = useMemo(() => {
    const counts = new Map<SearchResultType, number>();
    for (const record of records) {
      counts.set(record.type, (counts.get(record.type) ?? 0) + 1);
    }
    return counts;
  }, [records]);

  const populatedTypes = useMemo(
    () => typeConfigs.filter((config) => (totalByType.get(config.id) ?? 0) > 0),
    [totalByType],
  );

  // Full ranked match pool for the current query (or full index in browse mode).
  const queryPool = useMemo(
    () => (trimmed ? searchRecords(records, query) : records),
    [records, query, trimmed],
  );

  // Pool narrowed only by verification status (used for per-type counts & recovery).
  const statusPool = useMemo(
    () =>
      status === "verified"
        ? queryPool.filter(
            (record) => record.verification?.status === "verified",
          )
        : queryPool,
    [queryPool, status],
  );

  const matchCountByType = useMemo(() => {
    const counts = new Map<SearchResultType, number>();
    for (const record of statusPool) {
      counts.set(record.type, (counts.get(record.type) ?? 0) + 1);
    }
    return counts;
  }, [statusPool]);

  const verifiedCountInScope = useMemo(() => {
    const scoped = type
      ? queryPool.filter((record) => record.type === type)
      : queryPool;
    return scoped.filter((record) => record.verification?.status === "verified")
      .length;
  }, [queryPool, type]);

  const results = useMemo(
    () =>
      type ? statusPool.filter((record) => record.type === type) : statusPool,
    [statusPool, type],
  );

  const visibleResults = useMemo(
    () => results.slice(0, shown),
    [results, shown],
  );
  const remaining = results.length - visibleResults.length;

  const hiddenByType =
    Boolean(type) && results.length === 0 && statusPool.length > 0;
  const hiddenByVerified =
    status === "verified" &&
    results.length === 0 &&
    (type
      ? queryPool.some((record) => record.type === type)
      : queryPool.length > 0);

  const recoveryTypes = useMemo(() => {
    if (!hiddenByType) return [];
    return populatedTypes
      .map((config) => ({
        config,
        count: matchCountByType.get(config.id) ?? 0,
      }))
      .filter((entry) => entry.count > 0);
  }, [hiddenByType, populatedTypes, matchCountByType]);

  const selectTypes = useMemo(
    () =>
      populatedTypes.filter((config) => {
        if (!trimmed) return true;
        return (matchCountByType.get(config.id) ?? 0) > 0 || config.id === type;
      }),
    [populatedTypes, trimmed, matchCountByType, type],
  );

  const selectedTypeConfig = type
    ? typeById.get(type as SearchResultType)
    : undefined;

  // Global `/` shortcut to focus search and 0ms keyboard list navigation.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const inEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !inEditable
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }

      if (
        !filtering ||
        visibleResults.length === 0 ||
        target !== inputRef.current ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
        return;

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const count = visibleResults.length;
        const down = event.key === "ArrowDown";
        setActiveIndex((prev) =>
          down ? (prev + 1) % count : prev <= 0 ? count - 1 : prev - 1,
        );
      } else if (event.key === "Enter" && activeIndex >= 0) {
        const chosen = visibleResults[activeIndex];
        if (chosen) {
          event.preventDefault();
          router.push(chosen.href);
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [filtering, visibleResults, activeIndex, router]);

  useLayoutEffect(() => {
    if (activeIndex < 0 || document.activeElement !== inputRef.current) return;
    listRef.current?.children[activeIndex]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "instant",
    });
  }, [activeIndex]);

  return (
    <div>
      {/* Search & native filters — matches TransparencyFinder & DESIGN.md */}
      <form
        role="search"
        aria-label="Search BetterPagsanjan"
        onSubmit={(event) => event.preventDefault()}
        className={cn(
          "grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[minmax(0,1fr)_15rem_12.5rem]",
          (type || status) && "max-sm:[&>span]:col-span-2",
        )}
      >
        <label className="relative col-span-2 flex items-center md:col-span-1">
          <Search
            className="pointer-events-none absolute left-4 size-5 text-link"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="site-search"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search BetterPagsanjan"
            placeholder="Search services, offices, barangays, ordinances…"
            value={query}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                if (query) {
                  event.preventDefault();
                  update({ q: "" });
                } else {
                  inputRef.current?.blur();
                }
              }
            }}
            onChange={(event) => update({ q: event.target.value })}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white pr-11 pl-12 text-base text-ink placeholder:text-muted transition-colors duration-150 hover:border-link focus-visible:outline-link"
          />
          <kbd
            aria-hidden
            className={cn(
              "pointer-events-none absolute right-3 hidden h-6 min-w-6 items-center justify-center rounded border border-line bg-surface px-1.5 font-ui text-xs font-semibold text-muted transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:inline-flex",
              (inputFocused || query) && "opacity-0",
            )}
          >
            /
          </kbd>
          <button
            type="button"
            aria-label="Clear search"
            tabIndex={query ? 0 : -1}
            aria-hidden={!query}
            onClick={() => {
              update({ q: "" });
              inputRef.current?.focus();
            }}
            className={cn(
              "absolute right-0.5 flex size-11 items-center justify-center rounded-lg text-muted transition-[opacity,scale,color,background-color] duration-150 ease-[var(--ease-out)] hover:bg-surface hover:text-ink motion-safe:active:opacity-100 motion-safe:active:scale-[0.94]",
              query
                ? "pointer-events-auto scale-100"
                : "pointer-events-none scale-[0.92] opacity-0",
            )}
          >
            <X className="size-4" aria-hidden />
          </button>
        </label>

        <FilterSelect
          name="type"
          aria-label="Filter by section"
          value={type}
          onChange={(event) => update({ type: event.target.value })}
          className="h-full w-full max-[380px]:pr-7"
        >
          <option value="">
            {trimmed
              ? `All types (${statusPool.length})`
              : `All sections (${statusPool.length})`}
          </option>
          {selectTypes.map((config) => {
            const count = matchCountByType.get(config.id) ?? 0;
            return (
              <option key={config.id} value={config.id}>
                {config.label} ({count})
              </option>
            );
          })}
        </FilterSelect>

        <FilterSelect
          name="status"
          aria-label="Filter by verification status"
          value={status}
          onChange={(event) => update({ status: event.target.value })}
          className="h-full w-full max-[360px]:pr-7"
        >
          <option value="">All records</option>
          <option value="verified">
            Verified only ({verifiedCountInScope})
          </option>
        </FilterSelect>
      </form>

      {/* Status & reset bar — matches TransparencyFinder */}
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p role="status" aria-live="polite" className="tabular-nums">
          {filtering ? (
            <>
              <span className="font-medium text-ink">
                {results.length}{" "}
                {results.length === 1 ? "matching result" : "matching results"}
              </span>
              {trimmed ? ` for “${trimmed}”` : ""}
              {selectedTypeConfig ? ` in ${selectedTypeConfig.label}` : ""}
              {status === "verified" ? " · Verified only" : ""}
            </>
          ) : (
            <>
              <span className="font-medium text-ink">
                {records.length.toLocaleString("en-PH")} indexed records
              </span>{" "}
              across {populatedTypes.length} sections
            </>
          )}
        </p>

        <div className="flex items-center gap-4">
          {filtering && visibleResults.length > 0 ? (
            <span
              aria-hidden
              className="hidden items-center gap-1.5 text-xs text-muted [@media(hover:hover)_and_(pointer:fine)]:inline-flex"
            >
              <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-ui text-[11px] font-semibold text-graphite">
                ↑
              </kbd>
              <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-ui text-[11px] font-semibold text-graphite">
                ↓
              </kbd>
              <span>select</span>
            </span>
          ) : null}

          {filtering ? (
            <button
              type="button"
              className="min-h-11 shrink-0 font-semibold text-link transition-[color,scale] duration-150 ease-[var(--ease-out)] hover:underline motion-safe:active:opacity-100 motion-safe:active:scale-[0.97]"
              onClick={() => {
                update({ q: "", type: "", status: "" });
                inputRef.current?.focus();
              }}
            >
              Clear all
            </button>
          ) : null}
        </div>
      </div>

      {/* Stationary emergency quick-access band (0ms motion, verified contacts only) */}
      {emergencyActive ? (
        <section
          aria-label="Verified emergency contacts"
          className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Siren
                className="mt-0.5 size-5 shrink-0 text-red-700"
                aria-hidden
              />
              <div>
                <h2 className="font-display text-base font-semibold text-red-900">
                  For life-threatening emergencies, call{" "}
                  {nationalHotline.number} first
                </h2>
                <p className="mt-1 max-w-[66ch] text-sm leading-relaxed text-red-900/90">
                  Verified national and municipal numbers. Local numbers can
                  change — open the emergency page for sources and preparedness
                  guides.
                </p>
              </div>
            </div>
            <Link
              href="/emergency"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-red-900 underline hover:text-red-950"
            >
              All emergency info <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`tel:${nationalHotline.number}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white tabular-nums hover:bg-red-800"
            >
              <PhoneCall className="size-4 shrink-0" aria-hidden />
              Call {nationalHotline.number}
            </a>
            {emergencyHotlines.map((contact) => {
              const primary = contact.numbers[0]?.value;
              if (!primary) return null;
              const shortLabel =
                contact.id === "mdrrmo-opcen" ? "MDRRMO" : "BFP Fire";
              return (
                <a
                  key={contact.id}
                  href={`tel:${primary.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 bg-white px-3.5 text-sm font-semibold text-red-900 tabular-nums hover:border-red-500"
                >
                  <PhoneCall className="size-4 shrink-0" aria-hidden />
                  {shortLabel}: {primary}
                </a>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Idle view: editorial two-column ledger matching /transparency */}
      {!filtering ? (
        <div>
          <section
            aria-labelledby="popular-searches-heading"
            className="grid items-start border-t border-slate-300 pt-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 sm:pt-0 lg:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <div className="sm:py-6">
              <h2
                id="popular-searches-heading"
                className="text-base tracking-tight text-link sm:text-xl"
              >
                Popular searches
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Search by keyword, English or Tagalog question, ordinance
                number, or DPWH contract ID.
              </p>
            </div>

            <div className="py-4 sm:py-6">
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      update({ q: term, type: "", status: "" });
                      inputRef.current?.focus();
                    }}
                    className="min-h-11 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium text-graphite transition-[color,border-color,background-color,scale] duration-150 ease-[var(--ease-out)] hover:border-link hover:bg-primary-50 hover:text-link motion-safe:active:opacity-100 motion-safe:active:scale-[0.97]"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <ul className="mt-5 divide-y divide-line border-t border-line">
                {exampleQuestions.map((item) => (
                  <li key={item.query}>
                    <button
                      type="button"
                      onClick={() => {
                        update({ q: item.query, type: "", status: "" });
                        inputRef.current?.focus();
                      }}
                      className="group flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left transition-[color,scale] duration-150 ease-[var(--ease-out)] motion-safe:active:opacity-100 motion-safe:active:scale-[0.995]"
                    >
                      <span className="min-w-0">
                        <span className="block font-display text-sm font-semibold text-ink group-hover:text-link group-hover:underline sm:text-base">
                          “{item.query}”
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted sm:text-sm">
                          {item.hint}
                        </span>
                      </span>
                      <ArrowRight
                        className="size-4 shrink-0 text-bp-stone transition-[translate,color] duration-180 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-link"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            aria-labelledby="browse-sections-heading"
            className="grid items-start border-t border-slate-300 pt-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 sm:pt-0 lg:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <div className="sm:py-6">
              <h2
                id="browse-sections-heading"
                className="text-base tracking-tight text-link sm:text-xl"
              >
                Browse by section
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Open any indexed section directly without typing a query.
              </p>
            </div>

            <ul className="grid divide-y divide-line py-2 sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0 sm:py-3">
              {populatedTypes.map((config, index) => {
                const count = totalByType.get(config.id) ?? 0;
                return (
                  <li
                    key={config.id}
                    className={
                      index >= 2 ? "sm:border-t sm:border-line" : undefined
                    }
                  >
                    <button
                      type="button"
                      onClick={() => update({ q: "", type: config.id })}
                      className="group flex h-full w-full flex-col justify-between py-4 text-left transition-[color,scale] duration-150 ease-[var(--ease-out)] motion-safe:active:opacity-100 motion-safe:active:scale-[0.99]"
                    >
                      <div className="w-full">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-display text-base font-semibold text-ink group-hover:text-link group-hover:underline">
                            {config.label}
                          </span>
                          <span className="text-xs font-medium text-muted tabular-nums">
                            {count} {count === 1 ? "record" : "records"}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-graphite">
                          {config.description}
                        </p>
                      </div>
                      <span className="mt-2 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-link group-hover:underline">
                        Browse {config.label.toLowerCase()}
                        <ArrowRight
                          className="size-4 transition-[translate,color] duration-180 ease-[var(--ease-out)] group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      ) : results.length > 0 ? (
        <div>
          <ul
            ref={listRef}
            className="divide-y divide-line border-t border-slate-300 border-b"
          >
            {visibleResults.map((record, index) => {
              const config = typeById.get(record.type);
              const isKbActive = index === activeIndex;
              return (
                <li
                  key={record.id}
                  className="[content-visibility:auto] [contain-intrinsic-size:auto_7.5rem]"
                >
                  <Link
                    href={record.href}
                    prefetch={false}
                    className={cn(
                      "group -mx-2 grid gap-2 rounded-lg px-2 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 sm:py-5 lg:grid-cols-[16rem_minmax(0,1fr)]",
                      isKbActive
                        ? "bg-primary-50/75 ring-2 ring-inset ring-link/30 transition-none"
                        : "transition-[background-color,scale] duration-150 ease-[var(--ease-out)] hover:bg-surface/80 active:bg-surface motion-safe:active:opacity-100 motion-safe:active:scale-[0.995]",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-start sm:gap-2">
                      <Badge variant={config?.badgeVariant ?? "neutral"}>
                        {record.badge ?? config?.singular ?? record.type}
                      </Badge>
                      {record.verification ? (
                        <VerificationBadge verification={record.verification} />
                      ) : null}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display text-base leading-snug font-semibold tracking-tight text-ink group-hover:text-link group-hover:underline sm:text-lg [overflow-wrap:anywhere]">
                          <HighlightedText text={record.title} query={query} />
                        </span>
                        <ArrowRight
                          className="mt-1 size-4 shrink-0 text-bp-stone transition-[translate,color] duration-180 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-link"
                          aria-hidden
                        />
                      </div>
                      <p className="mt-1.5 max-w-[68ch] line-clamp-2 text-sm leading-relaxed text-graphite">
                        <HighlightedText
                          text={record.description}
                          query={query}
                        />
                      </p>
                      {record.meta ? (
                        <p className="mt-2 text-xs text-muted tabular-nums">
                          {record.meta}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {remaining > 0 ? (
            <div className="mt-6 text-center">
              <Button
                variant="secondary"
                onClick={() => {
                  const nextLimit = Math.min(
                    results.length,
                    shown + BATCH_SIZE,
                  );
                  const firstNewIndex = shown;
                  setShown(nextLimit);
                  requestAnimationFrame(() =>
                    listRef.current?.children[firstNewIndex]
                      ?.querySelector("a")
                      ?.focus(),
                  );
                }}
              >
                Show {Math.min(BATCH_SIZE, remaining)} more{" "}
                {Math.min(BATCH_SIZE, remaining) === 1 ? "result" : "results"}
                <ChevronDown className="size-4" aria-hidden />
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <EmptyState
          className="mt-2"
          icon={SearchX}
          title={
            hiddenByType
              ? `No matches in ${selectedTypeConfig?.label ?? "this section"}`
              : hiddenByVerified
                ? "No verified matches for this filter"
                : "No matching records"
          }
          description={
            hiddenByType
              ? `Your search matched ${statusPool.length} ${statusPool.length === 1 ? "record" : "records"} in other sections. Switch directly without retyping.`
              : hiddenByVerified
                ? "Matching records exist with verification still pending. You can include them or try another phrase."
                : "Try a shorter phrase such as “birth certificate” or “amilyar”, or ask BetterPagsanjan in plain language."
          }
          action={
            <div className="flex flex-col items-center gap-3">
              {recoveryTypes.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-2">
                  {recoveryTypes.map(({ config, count }) => (
                    <button
                      key={config.id}
                      type="button"
                      onClick={() => update({ type: config.id })}
                      className="min-h-11 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-medium text-graphite tabular-nums transition-[color,border-color,background-color,scale] duration-150 ease-[var(--ease-out)] hover:border-link hover:bg-primary-50 hover:text-link motion-safe:active:opacity-100 motion-safe:active:scale-[0.97]"
                    >
                      {config.label} · {count}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-center gap-3">
                {hiddenByType ? (
                  <Button
                    onClick={() => {
                      update({ type: "" });
                      inputRef.current?.focus();
                    }}
                  >
                    Show all {statusPool.length} results
                  </Button>
                ) : hiddenByVerified ? (
                  <Button
                    onClick={() => {
                      update({ status: "" });
                      inputRef.current?.focus();
                    }}
                  >
                    Include pending records
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      update({ q: "", type: "", status: "" });
                      inputRef.current?.focus();
                    }}
                  >
                    Clear search and filters
                  </Button>
                )}

                <Link
                  href="/ask"
                  prefetch={false}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline"
                >
                  Ask BetterPagsanjan
                </Link>
                <Link
                  href="/services/guide"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline"
                >
                  Find a service
                </Link>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
