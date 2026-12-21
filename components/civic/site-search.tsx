"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, SearchX } from "lucide-react";
import { SearchControls, useCivicSearch } from "./search-controls";
import { VerificationBadge } from "./verification-badge";
import { EmptyState } from "@/components/civic/empty-state";
import { Badge, type BadgeVariant } from "@/components/ui/badge";

import {
  searchRecords,
  type SearchRecord,
  type SearchResultType,
} from "@/lib/search";

interface SiteSearchProps {
  records: SearchRecord[];
}

const typeFilters: { id: SearchResultType; label: string }[] = [
  { id: "service", label: "Services" },
  { id: "office", label: "Offices" },
  { id: "barangay", label: "Barangays" },
  { id: "legislative", label: "Legislative" },
  { id: "project", label: "Projects" },
  { id: "transparency", label: "Transparency" },
  { id: "location", label: "Locations" },
  { id: "consultation", label: "Consultations" },
  { id: "page", label: "Pages" },
];

const typeBadgeVariant: Record<SearchResultType, BadgeVariant> = {
  service: "primary",
  office: "accent",
  barangay: "success",
  legislative: "primary",
  project: "warning",
  transparency: "neutral",
  location: "success",
  consultation: "accent",
  page: "neutral",
};

const typeLabel: Record<SearchResultType, string> = {
  service: "Service",
  office: "Office",
  barangay: "Barangay",
  legislative: "Legislative",
  project: "Project",
  transparency: "Transparency",
  location: "Location",
  consultation: "Consultation",
  page: "Page",
};

const popularSearches = [
  "Business permit",
  "Barangay clearance",
  "Birth certificate",
  "Real property tax",
  "Emergency",
];

export function SiteSearch({ records }: SiteSearchProps) {
  const search = useCivicSearch("type", typeFilters);
  const { query, filter, update } = search;
  const matches = useMemo(
    () => searchRecords(records, query),
    [records, query],
  );
  const results = filter
    ? matches.filter((record) => record.type === filter)
    : matches;
  const hidden = matches.length > 0 && results.length === 0;

  return (
    <div>
      <SearchControls
        search={search}
        placeholder="Search services, offices, barangays…"
        count={
          query.trim()
            ? results.length === 1
              ? "1 result"
              : `${results.length} results`
            : "Search by keyword or question"
        }
      />

      {query.trim() === "" ? (
        <div className="mt-10">
          <h2 className="text-sm font-semibold text-ink">Popular searches</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  update(term, "");
                }}
                className="min-h-11 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-bp-graphite hover:border-bp-stone hover:text-bp-ink"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : results.length > 0 ? (
        <>
          <ul className="mt-4 max-w-3xl list-none space-y-3">
            {results.map((record) => (
              <li
                key={record.id}
                className="[content-visibility:auto] [contain-intrinsic-size:auto_7rem]"
              >
                <Link
                  href={record.href}
                  className="group flex flex-col gap-1.5 rounded-xl bg-white p-4 border border-line transition-colors hover:border-link sm:flex-row sm:items-start sm:gap-4"
                >
                  <span className="shrink-0 pt-0.5">
                    <Badge variant={typeBadgeVariant[record.type]}>
                      {record.badge ?? typeLabel[record.type]}
                    </Badge>
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 font-semibold text-link [overflow-wrap:anywhere]">
                      {record.title}
                      <ArrowRight
                        className="size-4 shrink-0 text-bp-stone transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-bp-graphite">
                      {record.description}
                    </span>
                    {record.verification && (
                      <span className="mt-2 block">
                        <VerificationBadge verification={record.verification} />
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState
          className="mt-8"
          icon={SearchX}
          title={hidden ? "No matches in this category" : "No matching pages"}
          description={
            hidden
              ? "Other types of pages match your search."
              : "Try a shorter phrase, such as “birth certificate” or “amilyar”, or use the guided service finder."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => update(hidden ? query : "", "")}
                className="min-h-11 rounded-lg bg-link px-4 text-sm font-semibold text-white hover:bg-primary-800"
              >
                {hidden ? "Show all types" : "Clear search and filters"}
              </button>
              <Link
                href="/services/guide"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline"
              >
                Find a service
              </Link>
            </div>
          }
        />
      )}
    </div>
  );
}
