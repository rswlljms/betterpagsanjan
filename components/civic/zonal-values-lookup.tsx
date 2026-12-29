"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  ExternalLink,
  Factory,
  Home,
  Info,
  Layers,
  Search,
  SearchX,
  Sprout,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { SourceAttribution } from "@/components/civic/source-attribution";
import { VerificationNotice } from "@/components/civic/verification-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  BIR_CLASSIFICATION_LABELS,
  BIR_LAND_GROUP_LABELS,
  birZonalDataset,
  POBLACION_UNSPLIT_NOTICE,
} from "@/data/zonal-values/pagsanjan";
import { formatPesos } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  findZonalEntries,
  formatZonalBarangayCell,
  getZonalCoverageSummary,
  sortedZonalBarangays,
  zonalClassificationOptions,
  zonalGroupBadgeVariant,
} from "@/lib/zonal-values";
import type { BirLandGroup } from "@/types/civic";

const GROUP_ICONS: Record<BirLandGroup, typeof Home> = {
  residential: Home,
  commercial: Building2,
  industrial: Factory,
  agricultural: Sprout,
  "general-purpose": Layers,
};

export function ZonalValuesLookup() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearch(params.toString());
  }, [params]);

  const coverage = useMemo(() => getZonalCoverageSummary(), []);

  const { filters, barangayInfo, entries, totalEntries } = useMemo(
    () => findZonalEntries(new URLSearchParams(search)),
    [search],
  );

  const { q, barangay, classFilter, classLabel } = filters;
  const hasFilters = Boolean(q || barangay || classFilter);
  const isPoblacion = barangayInfo?.matchStatus === "unsplit-poblacion";

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams();
    const fields = {
      barangay,
      class: classFilter,
      q,
      ...changes,
    };
    for (const [key, value] of Object.entries(fields)) {
      if (value) next.set(key, value);
    }
    const url = new URL(window.location.href);
    url.search = next.toString();
    url.hash = "";
    setSearch(next.toString());
    window.history.replaceState(null, "", url);
  }

  function clearFilters() {
    update({ barangay: "", class: "", q: "" });
    inputRef.current?.focus();
  }

  const hasCustomClass =
    Boolean(classFilter) &&
    !zonalClassificationOptions.some((opt) => opt.value === classFilter);

  const statusText = (() => {
    const countLabel = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
    if (barangayInfo) {
      if (isPoblacion) {
        return `${countLabel} in shared POBLACION schedule (selected: ${barangayInfo.barangay.name})`;
      }
      return `${countLabel} in ${barangayInfo.barangay.name}`;
    }
    if (classFilter || q) {
      return `${countLabel} of ${totalEntries} matching entries`;
    }
    return `${totalEntries} entries across Pagsanjan (14 PSGC-matched barangays and 1 shared POBLACION schedule)`;
  })();

  const emptyStateCopy = (() => {
    if (barangayInfo && classFilter && !q) {
      return {
        title: `No ${classLabel} entries in ${barangayInfo.barangay.name}`,
        description: `BIR Department Order No. 018-2020 (${barangayInfo.zoneLabel}) lists no ${classLabel.toLowerCase()} zonal value entries for ${barangayInfo.barangay.name}. BetterPagsanjan does not estimate or interpolate missing schedules.`,
        primaryActionLabel: `Show all classes in ${barangayInfo.barangay.name}`,
        onPrimaryAction: () => update({ class: "" }),
      };
    }
    return {
      title: "No matching zonal value entries",
      description:
        "Try a shorter street name, vicinity, or clear the barangay or classification filter.",
      primaryActionLabel: "Clear all filters",
      onPrimaryAction: clearFilters,
    };
  })();

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="zonal-coverage-heading"
        className="rounded-xl border border-line bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="zonal-coverage-heading"
              className="font-display text-base font-semibold text-ink"
            >
              16-barangay coverage in BIR DO 018-2020
            </h2>
            <p className="mt-1 text-sm text-graphite">
              {coverage.matchedBarangays} barangays match directly by PSGC code
              ({coverage.matchedEntries} entries). Barangay I and Barangay II
              are grouped together under a single{" "}
              <span className="font-semibold">POBLACION</span> schedule (
              {coverage.poblacionEntries} shared entries).
            </p>
          </div>
          <span className="text-xs font-medium text-muted tabular-nums">
            {coverage.totalEntries} total entries · Effective{" "}
            {birZonalDataset.effectiveYear}
          </span>
        </div>

        <details className="group mt-3">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
            <span>Browse coverage across all 16 barangays</span>
            <ChevronDown
              className="size-4 shrink-0 bp-disclosure-chevron group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {coverage.barangays.map((item) => {
              const selected = barangay === item.barangay.slug;
              const isUnsplit = item.matchStatus === "unsplit-poblacion";
              return (
                <li key={item.barangay.slug}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        barangay: selected ? "" : item.barangay.slug,
                      })
                    }
                    className={cn(
                      "flex min-h-11 w-full flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors",
                      selected
                        ? "border-link bg-primary-50 text-ink"
                        : "border-line bg-white text-ink hover:border-link",
                    )}
                  >
                    <span className="flex w-full items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-link">
                        {item.barangay.name}
                      </span>
                      <span className="text-xs text-muted tabular-nums">
                        {isUnsplit
                          ? `${item.entryCount} shared`
                          : `${item.entryCount} ${item.entryCount === 1 ? "entry" : "entries"}`}
                      </span>
                    </span>
                    <span className="mt-0.5 text-xs text-muted tabular-nums">
                      PSGC {item.barangay.psgcCode}
                      {isUnsplit ? " · POBLACION (unsplit)" : ""}
                    </span>
                    {item.minPhpPerSqm !== null &&
                    item.maxPhpPerSqm !== null ? (
                      <span className="mt-1 text-xs font-medium text-graphite tabular-nums">
                        {item.minPhpPerSqm === item.maxPhpPerSqm
                          ? `${formatPesos(item.minPhpPerSqm)}/m²`
                          : `${formatPesos(item.minPhpPerSqm)} – ${formatPesos(item.maxPhpPerSqm)}/m²`}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      </section>

      <section aria-label="Search and filter BIR zonal values">
        <div
          role="search"
          aria-label="BIR zonal values"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_17rem_15rem]"
        >
          <label className="relative flex items-center sm:col-span-2 lg:col-span-1">
            <Search
              className="pointer-events-none absolute left-3.5 size-5 text-muted"
              aria-hidden
            />
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              name="q"
              maxLength={150}
              aria-label="Search street, subdivision, or vicinity"
              placeholder="Street, subdivision, or vicinity…"
              autoComplete="off"
              className="min-h-12 w-full rounded-lg border border-slate-500 bg-white px-11 text-base text-ink placeholder:text-muted hover:border-link"
              value={q}
              onChange={(event) => update({ q: event.target.value })}
            />
            {q ? (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute right-0.5 flex size-11 items-center justify-center rounded-lg text-muted hover:text-ink"
                onClick={() => {
                  update({ q: "" });
                  inputRef.current?.focus();
                }}
              >
                <X className="size-4" aria-hidden />
              </button>
            ) : null}
          </label>

          <FilterSelect
            name="barangay"
            className="h-full w-full"
            aria-label="Filter by barangay"
            value={barangay}
            onChange={(event) => update({ barangay: event.target.value })}
          >
            <option value="">All barangays ({totalEntries} entries)</option>
            {sortedZonalBarangays.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.psgcCode})
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            name="class"
            className="h-full w-full"
            aria-label="Filter by land classification"
            value={classFilter}
            onChange={(event) => update({ class: event.target.value })}
          >
            <option value="">All classifications</option>
            {hasCustomClass ? (
              <option value={classFilter}>{classLabel}</option>
            ) : null}
            {zonalClassificationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-medium text-graphite tabular-nums"
          >
            {statusText}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </section>

      {isPoblacion ? (
        <VerificationNotice title="Barangay I and Barangay II are not split in BIR DO 018-2020">
          <p>{POBLACION_UNSPLIT_NOTICE}</p>
        </VerificationNotice>
      ) : !barangay ? (
        <p className="flex items-start gap-2 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-graphite">
          <Info className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
          <span>
            Entries marked <strong className="font-semibold">POBLACION</strong>{" "}
            apply to both Barangay I (Poblacion) and Barangay II (Poblacion),
            which BIR DO 018-2020 does not split individually.
          </span>
        </p>
      ) : null}

      {entries.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              BIR Department Order No. 018-2020 zonal values for Pagsanjan,
              Laguna ({birZonalDataset.rdo})
            </caption>
            <thead>
              <tr className="border-b border-line bg-surface text-xs font-semibold text-muted">
                <th scope="col" className="hidden px-4 py-3 md:table-cell">
                  Barangay / Zone
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="md:hidden">Location &amp; street</span>
                  <span className="hidden md:inline">Street / Subdivision</span>
                </th>
                <th scope="col" className="hidden px-4 py-3 md:table-cell">
                  Vicinity
                </th>
                <th scope="col" className="px-3 py-3 sm:px-4">
                  Classification
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right whitespace-nowrap"
                >
                  Zonal value (₱/m²)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {entries.map((entry) => {
                const location = formatZonalBarangayCell(entry);
                const GroupIcon = GROUP_ICONS[entry.landGroup];
                const classFullLabel =
                  BIR_CLASSIFICATION_LABELS[entry.classification];
                const groupLabel = BIR_LAND_GROUP_LABELS[entry.landGroup];
                return (
                  <tr
                    key={entry.id}
                    className="align-top transition-colors hover:bg-surface/70"
                  >
                    <td className="hidden px-4 py-3.5 md:table-cell">
                      <span className="block font-medium text-ink">
                        {location.primary}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted tabular-nums">
                        {location.secondary}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="mb-1 block text-xs font-medium text-muted md:hidden">
                        {location.primary}
                      </span>
                      {entry.streetSubdivision ? (
                        <span className="block font-medium text-ink [overflow-wrap:anywhere]">
                          {entry.streetSubdivision}
                        </span>
                      ) : (
                        <span className="block text-muted">
                          —
                          <span className="sr-only">
                            {" "}
                            No street or subdivision specified
                          </span>
                        </span>
                      )}
                      {entry.vicinity ? (
                        <span className="mt-1 block text-xs text-graphite [overflow-wrap:anywhere] md:hidden">
                          Vicinity: {entry.vicinity}
                        </span>
                      ) : null}
                    </td>
                    <td className="hidden px-4 py-3.5 text-graphite [overflow-wrap:anywhere] md:table-cell">
                      {entry.vicinity ? (
                        entry.vicinity
                      ) : (
                        <span className="text-muted">
                          —
                          <span className="sr-only">
                            {" "}
                            No vicinity specified
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 sm:px-4">
                      <Badge
                        variant={zonalGroupBadgeVariant(entry.landGroup)}
                        title={classFullLabel}
                        className="whitespace-nowrap"
                      >
                        <GroupIcon className="size-3.5 shrink-0" aria-hidden />
                        <span>{entry.classification}</span>
                        <span className="sr-only sm:not-sr-only">
                          · {groupLabel}
                        </span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="block font-semibold text-ink tabular-nums">
                        {formatPesos(entry.valuePhpPerSqm)}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted tabular-nums">
                        Row {entry.sourceRow}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={SearchX}
          title={emptyStateCopy.title}
          description={emptyStateCopy.description}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={emptyStateCopy.onPrimaryAction}>
                {emptyStateCopy.primaryActionLabel}
              </Button>
              {hasFilters && (barangay || q) ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              ) : null}
            </div>
          }
        />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <SourceAttribution
          sourceId="bir-zonal-values"
          sourceUrl={birZonalDataset.sourceAttachmentUrl}
          lastChecked={birZonalDataset.lastChecked}
          note={`Schedule metadata: ${birZonalDataset.rdo}, ${birZonalDataset.departmentOrder} (effective ${birZonalDataset.effectiveYear}), workbook "${birZonalDataset.sourceWorkbook}", sheet "${birZonalDataset.sourceSheet}". Verify against the latest Department Order on bir.gov.ph/zonal-values before any tax filing.`}
        />
        <SourceAttribution
          sourceId="bettergov-bir-zonal"
          sourceUrl={birZonalDataset.verification.sourceUrl}
          lastChecked={birZonalDataset.lastChecked}
          note={birZonalDataset.verification.note}
        />
      </div>

      <p className="text-xs leading-relaxed text-muted">
        Direct BIR RDO No. 55 schedule archive:{" "}
        <a
          href={birZonalDataset.sourceAttachmentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-link underline hover:decoration-2"
        >
          BIR DO 018-2020 ZIP file
          <ExternalLink className="size-3 shrink-0" aria-hidden />
        </a>
        .
      </p>
    </div>
  );
}
