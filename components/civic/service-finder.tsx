"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Compass,
  HandHeart,
  HeartPulse,
  House,
  ReceiptText,
  Search,
  SearchX,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { formatPesos } from "@/lib/format";
import { highlightSegments, searchServices } from "@/lib/search-match";
import type { GovernmentService, ServiceCategory } from "@/types/civic";

const categoryIcons: Record<string, LucideIcon> = {
  business: BriefcaseBusiness,
  "civil-registry": BadgeCheck,
  taxation: ReceiptText,
  health: HeartPulse,
  social: HandHeart,
  barangay: House,
};

interface ServiceFinderProps {
  services: GovernmentService[];
  categories: ServiceCategory[];
}

function UrlFilterSync({
  validCategories,
  onSync,
}: {
  validCategories: Set<string>;
  onSync: (next: { q: string; category: string; status: string }) => void;
}) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const rawCategory = params.get("category") ?? "";
  const category = validCategories.has(rawCategory) ? rawCategory : "";
  const rawStatus = params.get("status") ?? "";
  const status =
    rawStatus === "verified" || rawStatus === "pending" ? rawStatus : "";

  useEffect(() => {
    onSync({ q, category, status });
  }, [q, category, status, onSync]);

  return null;
}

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

function serviceFeeLabel(service: GovernmentService): string | null {
  if (service.verification.status !== "verified" || !service.fees?.length) {
    return null;
  }
  const amounts = service.fees
    .map((fee) => fee.amount)
    .filter((amount): amount is number => typeof amount === "number");
  if (amounts.length === service.fees.length) {
    const total = amounts.reduce((sum, value) => sum + value, 0);
    return total === 0 ? "No fee (per charter)" : `Fee: ${formatPesos(total)}`;
  }
  return "Assessed fee";
}

function ServiceLedgerRow({
  service,
  categoryName,
  query,
}: {
  service: GovernmentService;
  categoryName?: string;
  query: string;
}) {
  const Icon = categoryIcons[service.category] ?? ClipboardList;
  const feeLabel = serviceFeeLabel(service);
  const requirementCount = service.requirements?.length ?? 0;

  return (
    <li>
      <Link
        href={`/services/${service.slug}`}
        className="group block py-4 transition-colors hover:bg-primary-50/50 focus-visible:bg-primary-50/50 sm:px-3 sm:py-5 [overflow-wrap:anywhere]"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          <Icon
            className="mt-0.5 size-5 shrink-0 text-link sm:size-6"
            strokeWidth={1.8}
            aria-hidden
          />
          <div className="flex min-w-0 grow flex-wrap items-center justify-between gap-2">
            <h3 className="font-display inline-flex items-center gap-1.5 text-base font-semibold leading-snug tracking-tight text-link group-hover:underline sm:text-lg">
              <span>
                <HighlightedText text={service.title} query={query} />
              </span>
              <ArrowRight
                className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {categoryName ? (
                <Badge variant="primary">{categoryName}</Badge>
              ) : null}
              <VerificationBadge verification={service.verification} />
            </div>
          </div>
        </div>

        <div className="mt-2 space-y-2.5 sm:pl-10">
          <p className="max-w-[74ch] text-sm leading-relaxed text-graphite">
            <HighlightedText text={service.description} query={query} />
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted sm:text-sm">
            {service.office ? (
              <span className="inline-flex items-center gap-1.5 text-ink">
                <Building2 className="size-4 shrink-0 text-link" aria-hidden />
                {service.office.name}
              </span>
            ) : null}
            {feeLabel ? (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Wallet className="size-3.5 shrink-0 text-muted" aria-hidden />
                {feeLabel}
              </span>
            ) : null}
            {requirementCount > 0 ? (
              <span className="tabular-nums">
                {requirementCount}{" "}
                {requirementCount === 1 ? "requirement" : "requirements"}
              </span>
            ) : null}
            {service.lastChecked ? (
              <span>Checked {service.lastChecked}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </li>
  );
}

export function ServiceFinder({ services, categories }: ServiceFinderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const validCategories = useMemo(
    () => new Set(categories.map((category) => category.id)),
    [categories],
  );

  const countsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const service of services) {
      counts.set(service.category, (counts.get(service.category) ?? 0) + 1);
    }
    return counts;
  }, [services]);

  const verifiedTotal = useMemo(
    () =>
      services.filter((service) => service.verification.status === "verified")
        .length,
    [services],
  );
  const pendingTotal = services.length - verifiedTotal;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const syncFromUrl = useMemo(
    () => (next: { q: string; category: string; status: string }) => {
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

  const matches = useMemo(
    () => searchServices(services, query),
    [services, query],
  );

  const filtered = useMemo(
    () =>
      matches.filter((service) => {
        if (category && service.category !== category) return false;
        if (status && service.verification.status !== status) return false;
        return true;
      }),
    [matches, category, status],
  );

  const hiddenByFilter = matches.length > 0 && filtered.length === 0;
  const filtering = query.trim() !== "" || category !== "" || status !== "";
  const activeCategoryName = category
    ? categoryById.get(category)?.name
    : undefined;

  return (
    <div>
      <Suspense fallback={null}>
        <UrlFilterSync validCategories={validCategories} onSync={syncFromUrl} />
      </Suspense>

      <div
        role="search"
        aria-label="Search government services"
        className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[minmax(0,1fr)_14rem_13rem]"
      >
        <label className="relative col-span-2 flex items-center md:col-span-1">
          <Search
            className="pointer-events-none absolute left-3.5 size-5 text-link"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="service-search"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search services"
            placeholder="Try “permit” or “amilyar”…"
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
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} ({countsByCategory.get(item.id) ?? 0})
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
          <option value="verified">Verified only ({verifiedTotal})</option>
          <option value="pending">Pending ({pendingTotal})</option>
        </FilterSelect>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <p role="status" className="text-muted tabular-nums">
          {filtering ? (
            <>
              <span className="font-semibold text-ink">{filtered.length}</span>{" "}
              of {services.length}{" "}
              {services.length === 1 ? "service" : "services"}
              {activeCategoryName ? ` in ${activeCategoryName}` : ""}
            </>
          ) : (
            <>
              <span className="font-semibold text-ink">
                {services.length} service{" "}
                {services.length === 1 ? "guide" : "guides"}
              </span>{" "}
              ({verifiedTotal} verified · {pendingTotal} pending)
            </>
          )}
        </p>
        {filtering ? (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      <section
        id="services"
        aria-labelledby="services-heading"
        className="mt-3 scroll-mt-24"
      >
        <h2 id="services-heading" className="sr-only">
          All services
        </h2>
        {filtered.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {filtered.map((service) => (
              <ServiceLedgerRow
                key={service.id}
                service={service}
                categoryName={categoryById.get(service.category)?.name}
                query={query}
              />
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={SearchX}
              title={
                hiddenByFilter
                  ? "No matches under current filters"
                  : "No matching services"
              }
              description={
                hiddenByFilter
                  ? "Other categories or statuses match your search."
                  : "Try a shorter service name or use the step-by-step service guide."
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-3">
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
                  <Link
                    href="/services/guide"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                  >
                    <Compass className="size-4 shrink-0" aria-hidden />
                    Help me choose
                  </Link>
                </div>
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
