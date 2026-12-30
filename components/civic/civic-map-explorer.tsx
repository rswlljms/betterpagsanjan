"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Building2,
  ChevronDown,
  Crosshair,
  ExternalLink,
  Landmark,
  MapPin,
  Search,
  SearchX,
  ShieldAlert,
  Stethoscope,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { revealRecord } from "./reveal-record";
import { SourceLink } from "./contact-links";
import { CorrectionLink } from "@/components/civic/correction-banner";
import { EmptyState } from "@/components/civic/empty-state";
import { FullCivicMapLoader } from "@/components/civic/full-civic-map-loader";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  civicLocations as locations,
  findCivicLocations,
  getMappableLocations,
  isMappableLocation,
  locationCategoryLabels,
} from "@/data/locations/locations";
import { getSource } from "@/data/sources";
import type { CivicLocation, CivicLocationCategory } from "@/types/civic";

const categoryIcons: Partial<Record<CivicLocationCategory, LucideIcon>> = {
  government: Landmark,
  emergency: ShieldAlert,
  health: Stethoscope,
  barangay: Building2,
  community: Users,
};

// The directory and the lazy Leaflet view share the same local dataset.
const totalMappable = getMappableLocations();
const verifiedTotal = locations.filter(
  (item) => item.verification.status === "verified",
).length;
const pendingTotal = locations.length - verifiedTotal;
const counts = new Map<CivicLocationCategory, number>();
for (const { category } of locations) {
  counts.set(category, (counts.get(category) ?? 0) + 1);
}
const validCategories = new Set<string>(counts.keys());

function UrlFilterSync({
  onSync,
}: {
  onSync: (
    next: { q: string; category: string; status: string },
    target?: CivicLocation,
  ) => void;
}) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const rawCategory = params.get("category") ?? "";
  const category = validCategories.has(rawCategory) ? rawCategory : "";
  const rawStatus = params.get("status") ?? "";
  const status =
    rawStatus === "verified" || rawStatus === "pending" ? rawStatus : "";

  useEffect(() => {
    function syncLocations() {
      const id = window.location.hash.slice(1);
      const target = locations.find((item) => "location-" + item.id === id);
      const hidden =
        target &&
        !findCivicLocations([target], q, category, status).results.length;
      onSync(
        hidden ? { q: "", category: "", status: "" } : { q, category, status },
        target,
      );
      if (target) revealRecord(id, hidden ? ["q", "category", "status"] : []);
    }
    syncLocations();
    window.addEventListener("hashchange", syncLocations);
    return () => window.removeEventListener("hashchange", syncLocations);
  }, [q, category, status, onSync]);

  return null;
}

function LocationLedgerRow({
  location,
  onFocusOnMap,
}: {
  location: CivicLocation;
  onFocusOnMap: (id: string) => void;
}) {
  const hasCoords = isMappableLocation(location);
  const osmUrl =
    location.osmUrl ??
    (hasCoords
      ? `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`
      : undefined);
  const source = location.verification.sourceId
    ? getSource(location.verification.sourceId)
    : undefined;
  const sourceUrl = location.verification.sourceUrl ?? source?.url;
  const Icon = categoryIcons[location.category] ?? MapPin;

  return (
    <li
      id={`location-${location.id}`}
      tabIndex={-1}
      className="scroll-mt-24 py-4 transition-colors hover:bg-surface/60 target:bg-primary-50 target:outline-2 target:outline-link sm:px-3 sm:py-5 [overflow-wrap:anywhere]"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <Icon
          className="mt-0.5 size-5 shrink-0 text-link sm:size-6"
          strokeWidth={1.8}
          aria-hidden
        />
        <div className="flex min-w-0 grow flex-wrap items-center justify-between gap-2">
          <h3 className="font-ui text-base font-semibold leading-snug text-ink sm:text-lg">
            {location.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">
              {locationCategoryLabels[location.category]}
            </Badge>
            <VerificationBadge verification={location.verification} />
          </div>
        </div>
      </div>

      <div className="mt-2 space-y-2 sm:pl-10">
        {location.description ? (
          <p className="max-w-[72ch] text-sm leading-relaxed text-graphite">
            {location.description}
          </p>
        ) : null}

        {location.address ? (
          <p className="flex items-start gap-2 text-sm leading-relaxed text-ink">
            <MapPin className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
            <span>{location.address}</span>
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-5 text-sm">
          {hasCoords ? (
            <button
              type="button"
              onClick={() => onFocusOnMap(location.id)}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              <Crosshair className="size-4 shrink-0" aria-hidden />
              Show approximate pin
            </button>
          ) : (
            <span className="inline-flex min-h-11 items-center text-xs text-muted">
              Address verified · map pin not yet available
            </span>
          )}
          {osmUrl ? (
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
            >
              OpenStreetMap
              <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            </a>
          ) : null}
        </div>

        <div className="flex flex-wrap items-start gap-x-4 text-xs text-muted">
          {sourceUrl ? (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
            >
              {source?.name ?? "Source document"}
              <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            </a>
          ) : null}
          {location.pinSourceUrl && (
            <SourceLink href={location.pinSourceUrl}>
              Contributor pin
            </SourceLink>
          )}
          {location.lastChecked ? (
            <span className="inline-flex min-h-11 items-center">
              Last checked {location.lastChecked}
            </span>
          ) : null}
          {location.verification.status === "pending" ? (
            <CorrectionLink
              subject={location.name}
              path={`/map#location-${location.id}`}
              kind="verification"
              label="Suggest verified source"
            />
          ) : null}
          {location.verification.note ? (
            <details className="group min-w-0 flex-[1_1_12rem]">
              <summary className="flex min-h-11 w-fit list-none items-center gap-1.5 font-medium text-link hover:underline [&::-webkit-details-marker]:hidden">
                Verification notes
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 bp-disclosure-chevron group-open:rotate-180"
                />
              </summary>
              <p className="max-w-[70ch] pb-1 leading-relaxed text-graphite">
                {location.verification.note}
              </p>
            </details>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function CivicMapExplorer() {
  const inputRef = useRef<HTMLInputElement>(null);
  const mapSectionRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    totalMappable[0]?.id ?? "",
  );
  const [focusRequest, setFocusRequest] = useState(0);

  const syncFromUrl = useMemo(
    () =>
      (
        next: { q: string; category: string; status: string },
        target?: CivicLocation,
      ) => {
        if (target && isMappableLocation(target)) setSelectedId(target.id);
        setQuery(next.q);
        setCategory(next.category);
        setStatus(next.status);
      },
    [],
  );

  function updateFilters(
    next: Partial<{ q: string; category: string; status: string }>,
  ) {
    const merged = {
      q: next.q ?? query,
      category: next.category ?? category,
      status: next.status ?? status,
    };
    setQuery(merged.q);
    setCategory(merged.category);
    setStatus(merged.status);

    const url = new URL(window.location.href);
    if (merged.q) url.searchParams.set("q", merged.q);
    else url.searchParams.delete("q");
    if (merged.category) url.searchParams.set("category", merged.category);
    else url.searchParams.delete("category");
    if (merged.status) url.searchParams.set("status", merged.status);
    else url.searchParams.delete("status");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  function clearAllFilters() {
    updateFilters({ q: "", category: "", status: "" });
    inputRef.current?.focus();
  }

  function clearRestrictiveFilters() {
    updateFilters({ category: "", status: "" });
    inputRef.current?.focus();
  }

  const { results, hiddenByFilter } = useMemo(
    () => findCivicLocations(locations, query, category, status),
    [query, category, status],
  );

  const filteredMappable = useMemo(
    () => results.filter(isMappableLocation),
    [results],
  );
  const filteredVerifiedMapped = useMemo(
    () =>
      filteredMappable.filter((item) => item.verification.status === "verified")
        .length,
    [filteredMappable],
  );
  const filteredPendingMapped =
    filteredMappable.length - filteredVerifiedMapped;

  const filtering = query.trim() !== "" || category !== "" || status !== "";

  function handleFocusOnMap(id: string) {
    setSelectedId(id);
    setFocusRequest((count) => count + 1);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    mapSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div>
      <Suspense fallback={null}>
        <UrlFilterSync onSync={syncFromUrl} />
      </Suspense>

      {/* Discovery controls aligned with /transparency, /barangays, /search */}
      <div
        role="search"
        aria-label="Filter civic map and locations"
        className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[minmax(0,1fr)_13rem_13.5rem]"
      >
        <label className="relative col-span-2 flex items-center md:col-span-1">
          <Search
            className="pointer-events-none absolute left-3.5 size-5 text-link"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="map-location-search"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search civic locations or addresses"
            placeholder="Search locations or addresses…"
            value={query}
            onChange={(event) => updateFilters({ q: event.target.value })}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white pr-11 pl-11 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                updateFilters({ q: "" });
                inputRef.current?.focus();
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
          aria-label="Filter by category"
          value={category}
          onChange={(event) => updateFilters({ category: event.target.value })}
          className="w-full"
        >
          <option value="">All categories</option>
          {[...counts].map(([id, count]) => (
            <option key={id} value={id}>
              {locationCategoryLabels[id]} ({count})
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          name="status"
          aria-label="Filter by verification status"
          value={status}
          onChange={(event) => updateFilters({ status: event.target.value })}
          className="w-full"
        >
          <option value="">All statuses</option>
          <option value="verified">
            Verified facilities ({verifiedTotal})
          </option>
          <option value="pending">Pending facilities ({pendingTotal})</option>
        </FilterSelect>
      </div>

      {/* Live count & quick actions */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <p role="status" className="text-muted tabular-nums">
          {filtering ? (
            <>
              <span className="font-semibold text-ink">{results.length}</span>{" "}
              of {locations.length}{" "}
              {locations.length === 1 ? "location" : "locations"} (
              {filteredMappable.length} pinned)
            </>
          ) : (
            <>
              <span className="font-semibold text-ink">
                {totalMappable.length} pinned{" "}
                {totalMappable.length === 1 ? "location" : "locations"}
              </span>{" "}
              ({filteredVerifiedMapped} verified facilities ·{" "}
              {filteredPendingMapped} pending) · {locations.length} total in
              directory
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-4">
          {filtering ? (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
            >
              Reset filters
            </button>
          ) : null}
          <a
            href="#locations"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline sm:hidden"
          >
            Jump to directory
            <ArrowDown className="size-4" aria-hidden />
          </a>
        </div>
      </div>

      {/* Interactive map canvas + inspector */}
      <section
        ref={mapSectionRef}
        aria-labelledby="interactive-map-heading"
        className="mt-3 scroll-mt-24"
      >
        <h2 id="interactive-map-heading" className="sr-only">
          Interactive map
        </h2>
        {totalMappable.length > 0 ? (
          <>
            <FullCivicMapLoader
              locations={filteredMappable}
              selectedId={selectedId}
              onSelectLocation={setSelectedId}
              focusRequest={focusRequest}
              hasActiveFilters={filtering}
              onResetFilters={
                hiddenByFilter ? clearRestrictiveFilters : clearAllFilters
              }
            />
            <p className="mt-3 max-w-[74ch] text-xs leading-relaxed text-muted">
              Map tiles and barangay boundaries © OpenStreetMap contributors
              (ODbL — community-mapped and approximate, not a legal survey). All
              pins are approximate. Blue markers identify verified facilities.
              Amber markers identify facilities awaiting verification.
            </p>
          </>
        ) : (
          <p className="max-w-2xl rounded-xl border border-line bg-surface p-5 text-sm leading-relaxed text-graphite">
            No map pins yet — coordinates have not been verified for any
            location, so no decorative map is shown. Locations below are listed
            with their verified addresses.
          </p>
        )}
      </section>

      {/* Text directory ledger (SSR HTML for accessibility, SEO, and offline use) */}
      <section
        id="locations"
        aria-labelledby="locations-heading"
        className="mt-10 scroll-mt-24 sm:mt-12"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="locations-heading"
              className="text-xl tracking-tight text-ink sm:text-2xl"
            >
              All locations
            </h2>
            <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-muted">
              Text alternative to the map above — every location is listed with
              its verification status and source, including verified offices
              without map coordinates yet.
            </p>
          </div>
          <span className="text-sm font-medium text-muted tabular-nums">
            {results.length} {results.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {results.length > 0 ? (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {results.map((location) => (
              <LocationLedgerRow
                key={location.id}
                location={location}
                onFocusOnMap={handleFocusOnMap}
              />
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={SearchX}
              title={
                hiddenByFilter
                  ? "No locations match these filters"
                  : "No matching locations"
              }
              description={
                hiddenByFilter
                  ? "Your search matches a location in another category or verification status."
                  : "Try a shorter place name, street, or barangay, or clear your filters."
              }
              action={
                <Button
                  variant="secondary"
                  onClick={
                    hiddenByFilter ? clearRestrictiveFilters : clearAllFilters
                  }
                >
                  {hiddenByFilter
                    ? "Show all categories and statuses"
                    : "Clear search and filters"}
                </Button>
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
