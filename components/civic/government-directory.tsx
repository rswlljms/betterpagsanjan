"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Info,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { revealRecord } from "./reveal-record";
import { CorrectionLink } from "@/components/civic/correction-banner";
import { EmptyState } from "@/components/civic/empty-state";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { getOffice } from "@/data/government/offices";
import { officials as roster } from "@/data/government/officials";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { formatLongDate } from "@/lib/format";
import {
  findDirectoryEntries,
  officeGroups,
  type DirectoryGuide,
} from "@/lib/government-directory";
import type { GovernmentOffice } from "@/types/civic";

const summaryStyle =
  "flex min-h-11 list-none items-center justify-between gap-4 py-2 font-semibold text-ink hover:text-link group-open:text-link [&::-webkit-details-marker]:hidden";
const chevronStyle =
  "size-5 shrink-0 text-link bp-disclosure-chevron group-open:rotate-180";

function OfficeRow({
  office,
  searching,
}: {
  office: GovernmentOffice & { guides: DirectoryGuide[] };
  searching: boolean;
}) {
  const { verification, phone, email } = office;
  const verified = verification.status === "verified";
  const source = verification.sourceId
    ? getSource(verification.sourceId)
    : undefined;
  return (
    <li
      id={`office-${office.id}`}
      tabIndex={-1}
      className="py-2 target:bg-primary-50 target:outline-2 target:outline-link [overflow-wrap:anywhere]"
    >
      <details className="group" open={searching}>
        <summary className={summaryStyle}>
          <span>{office.name}</span>
          <ChevronDown aria-hidden className={chevronStyle} />
        </summary>
        <div className="max-w-[70ch] space-y-2 pb-2 text-sm leading-relaxed">
          <p>{office.description}</p>
          {office.guides.length ? (
            <div className="flex flex-wrap gap-x-5">
              {office.guides.map(({ slug, title }) => (
                <Link
                  key={slug}
                  href={`/services/${slug}`}
                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline"
                >
                  {title} <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              ))}
            </div>
          ) : null}
          {office.address && (
            <p className="flex items-start gap-2">
              <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-link" />
              {office.address}
            </p>
          )}
          {office.officeHours && (
            <p className="flex items-start gap-2">
              <Clock aria-hidden className="mt-1 size-4 shrink-0 text-link" />
              {office.officeHours}
            </p>
          )}
          {office.statutoryBasis && (
            <p className="text-xs text-muted">
              Legal basis · {office.statutoryBasis}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <VerificationBadge verification={verification} />
            {verification.sourceUrl && (
              <a
                href={verification.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-link hover:underline"
              >
                {source?.name ?? "Official source"}{" "}
                <ExternalLink aria-hidden className="size-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-x-5 text-sm">
        {verified && phone && (
          <a
            href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
            className="inline-flex min-h-11 items-center gap-2 font-medium text-link tabular-nums hover:underline"
          >
            <Phone aria-hidden className="size-4 shrink-0" />
            {phone}
          </a>
        )}
        {verified && email && (
          <a
            href={`mailto:${email}`}
            className="inline-flex min-h-11 min-w-0 items-center gap-2 font-medium text-link hover:underline"
          >
            <Mail aria-hidden className="size-4 shrink-0" />
            <span className="min-w-0">{email}</span>
          </a>
        )}
        {(!verified || (!phone && !email)) && (
          <>
            <span className="text-muted">Direct contact not yet verified</span>
            <a
              href="#municipal-hall"
              className="inline-flex min-h-11 items-center gap-1 font-medium text-link hover:underline"
            >
              Contact Municipal Hall{" "}
              <ArrowRight aria-hidden className="size-4" />
            </a>
            {!verified && (
              <CorrectionLink
                subject={office.name}
                path={`/government#office-${office.id}`}
                kind="verification"
                label="Suggest verified contact"
              />
            )}
          </>
        )}
      </div>
    </li>
  );
}

export function GovernmentDirectory({ guides }: { guides: DirectoryGuide[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function syncDirectory() {
      const { hash, search } = window.location;
      const params = new URLSearchParams(search);
      const q = params.get("q") ?? "";
      const raw = params.get("filter") ?? "";
      const filter =
        raw === "offices" ||
        raw === "officials" ||
        Object.hasOwn(officeGroups, raw)
          ? raw
          : "";
      const id = hash.slice(1);
      const office = id.startsWith("office-") && getOffice(id.slice(7));
      const official =
        id.startsWith("official-") &&
        roster.find((person) => person.id === id.slice(9));
      let hidden = false;
      if (office || official) {
        const visible = findDirectoryEntries(q, filter, guides);
        hidden = office
          ? !visible.offices.some((row) => row.id === office.id)
          : !!official &&
            !visible.officials.some((row) => row.id === official.id);
        revealRecord(id, hidden ? ["q", "filter"] : []);
      }
      setQuery(hidden ? "" : q);
      setFilter(hidden ? "" : filter);
    }
    syncDirectory();
    window.addEventListener("hashchange", syncDirectory);
    return () => window.removeEventListener("hashchange", syncDirectory);
  }, [guides]);

  function updateFilters(next: { query?: string; filter?: string }) {
    const nextQuery = next.query ?? query;
    const nextFilter = next.filter ?? filter;
    setQuery(nextQuery);
    setFilter(nextFilter);
    const url = new URL(window.location.href);
    if (nextQuery) url.searchParams.set("q", nextQuery);
    else url.searchParams.delete("q");
    if (nextFilter) url.searchParams.set("filter", nextFilter);
    else url.searchParams.delete("filter");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  const { offices, officials, hiddenByFilter } = findDirectoryEntries(
    query,
    filter,
    guides,
  );

  return (
    <div className="min-w-0">
      <div
        role="search"
        aria-label="Government directory"
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_16.5rem]"
      >
        <div className="relative min-w-0">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="directory-search"
            ref={input}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search offices, services or officials"
            placeholder="Office, service or name…"
            value={query}
            onChange={(event) => updateFilters({ query: event.target.value })}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white px-11 text-base text-ink placeholder:text-muted hover:border-link [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                updateFilters({ query: "" });
                input.current?.focus();
              }}
              className="absolute top-0 right-0 grid size-12 place-items-center rounded-lg text-muted hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <FilterSelect
          name="filter"
          aria-label="Filter directory"
          className="min-h-12 w-full"
          value={filter}
          onChange={(event) => updateFilters({ filter: event.target.value })}
        >
          <option value="">All entries</option>
          <option value="offices">Municipal offices</option>
          <option value="officials">Public officials</option>
          <optgroup label="Office groups">
            {Object.entries(officeGroups).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </optgroup>
        </FilterSelect>
      </div>

      <div className="my-2 flex min-h-11 flex-wrap items-center justify-between gap-x-3 text-sm">
        <p role="status" className="text-muted tabular-nums">
          {offices.length} {offices.length === 1 ? "office" : "offices"} ·{" "}
          {officials.length} {officials.length === 1 ? "official" : "officials"}
        </p>
        {offices.length > 0 && officials.length > 0 && (
          <a
            href="#officials-heading"
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline"
          >
            Public officials <ArrowDown aria-hidden className="size-4" />
          </a>
        )}
      </div>

      {!offices.length && !officials.length && (
        <EmptyState
          icon={SearchX}
          title={
            hiddenByFilter
              ? "No matches in this group"
              : "No matching offices or officials"
          }
          description={
            hiddenByFilter
              ? "Other entries match your search."
              : "Try a shorter name or a service such as birth certificate."
          }
          action={
            <Button
              variant="secondary"
              onClick={() => {
                updateFilters({
                  query: hiddenByFilter ? query : "",
                  filter: "",
                });
                input.current?.focus();
              }}
            >
              {hiddenByFilter
                ? "Show all matching entries"
                : "Clear search and filters"}
            </Button>
          }
        />
      )}

      {/* Offices by group */}
      {offices.length > 0 && (
        <section aria-labelledby="offices-heading">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2
              id="offices-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              Municipal offices
            </h2>
            <a
              href={getSource("pagsanjan-citizens-charter")?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              2026 Citizen’s Charter{" "}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
          <p className="mt-1 mb-4 text-sm leading-relaxed text-muted">
            Open an office for its duties, service guides and sources. Call and
            email links use verified contacts from the Citizen’s Charter.
          </p>
          {Object.entries(officeGroups).map(([id, label]) => {
            const group = offices.filter((office) => office.group === id);
            if (!group.length) return null;
            return (
              <div key={id} className="mb-5">
                <h3 className="border-b border-line bg-surface px-3 py-2.5 text-sm font-semibold text-link">
                  {label}
                </h3>
                <ul className="divide-y divide-line px-3">
                  {group.map((office) => (
                    <OfficeRow
                      key={office.id}
                      office={office}
                      searching={Boolean(query.trim())}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      )}

      {/* Officials */}
      {officials.length > 0 && (
        <section aria-labelledby="officials-heading">
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line pb-2">
            <h2
              id="officials-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              Public officials
            </h2>
            <a
              href={`${site.legislativePortal}/legislative`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              Legislative directory{" "}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
          <ul className="divide-y divide-line">
            {officials.map((official) => (
              <li
                key={official.id}
                id={"official-" + official.id}
                tabIndex={-1}
                className="py-2 target:bg-primary-50"
              >
                <details className="group">
                  <summary className={summaryStyle}>
                    <span>
                      <span className="block">{official.name}</span>
                      <span className="mt-0.5 block text-sm font-normal text-muted">
                        {official.position}
                      </span>
                    </span>
                    <ChevronDown aria-hidden className={chevronStyle} />
                  </summary>
                  {official.id !== "mayor" && official.note && (
                    <p className="text-sm leading-relaxed">{official.note}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span>Verified {formatLongDate(official.verifiedAt)}</span>
                    <a
                      href={official.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
                    >
                      <span className="sr-only">
                        Source for {official.name} from{" "}
                      </span>
                      {getSource(official.sourceId)?.organization ??
                        "Official source"}
                      {official.sourceUrl.endsWith(".pdf") && " (PDF)"}
                      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    </a>
                  </div>
                </details>
                {official.id === "mayor" && official.note && (
                  <div className="mb-2 rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">
                    <p className="mb-1 flex items-center gap-2 font-semibold">
                      <Info className="size-4" aria-hidden /> Sources differ
                    </p>
                    <p>{official.note}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {(offices.length > 0 || officials.length > 0) && (
        <a
          href="#directory-search"
          className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline"
        >
          Back to search <ArrowUp aria-hidden className="size-4" />
        </a>
      )}
    </div>
  );
}
