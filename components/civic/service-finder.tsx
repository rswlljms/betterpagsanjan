"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SearchX } from "lucide-react";
import { EmptyState } from "./empty-state";
import { SearchControls, useCivicSearch } from "./search-controls";
import { ServiceCard } from "./service-card";
import { searchServices } from "@/lib/search-match";
import type { GovernmentService, ServiceCategory } from "@/types/civic";

interface ServiceFinderProps {
  services: GovernmentService[];
  categories: ServiceCategory[];
}

export function ServiceFinder({ services, categories }: ServiceFinderProps) {
  const search = useCivicSearch(
    "category",
    categories.map(({ id, name }) => ({ id, label: name })),
  );
  const { query, filter, update } = search;
  const matches = useMemo(
    () => searchServices(services, query),
    [services, query],
  );
  const filtered = filter
    ? matches.filter((service) => service.category === filter)
    : matches;
  const hidden = matches.length > 0 && filtered.length === 0;

  return (
    <div>
      <SearchControls
        search={search}
        count={
          filtered.length === 1 ? "1 service" : `${filtered.length} services`
        }
        placeholder="Try “permit” or “amilyar”…"
      />
      {filtered.length > 0 ? (
        <ul className="mt-4 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <li key={service.id}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-4"
          icon={SearchX}
          title={
            hidden ? "No matches in this category" : "No matching services"
          }
          description={
            hidden
              ? "Other categories match your search."
              : "Try a service name or choose what you need to do in the guide."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => update(hidden ? query : "", "")}
                className="min-h-11 rounded-lg bg-link px-4 text-sm font-semibold text-white hover:bg-primary-800"
              >
                {hidden ? "Show all categories" : "Clear search and filters"}
              </button>
              <Link
                href="/services/guide"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-link underline"
              >
                Help me choose
              </Link>
            </div>
          }
        />
      )}
    </div>
  );
}
