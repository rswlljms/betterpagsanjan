"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Search, SearchX, X } from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { ProcurementNotice } from "@/components/civic/procurement-notice";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { procurementSnapshot } from "@/data/procurement";
import { findNotices, noticeOptions, type NoticeView } from "@/lib/procurement";
import { cn } from "@/lib/utils";

const views = [
  { id: "bids", label: "Bid notices" },
  { id: "awards", label: "Awards" },
] as const;

export function ProcurementExplorer() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.toString());
  const input = useRef<HTMLInputElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => setSearch(params.toString()), [params]);

  const {
    view,
    query,
    year,
    type,
    status,
    sort,
    count,
    start,
    page,
    pages,
    results,
  } = useMemo(() => findNotices(new URLSearchParams(search)), [search]);
  const { years, types, statuses } = noticeOptions[view];
  const isAward = view === "awards";
  const filtering = !!(year || type || status);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams();
    const fields = {
      view: isAward ? "awards" : "",
      q: query,
      year,
      type,
      status,
      sort,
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

  function switchView(id: NoticeView) {
    if (id !== view) {
      update({
        view: id === "bids" ? "" : id,
        status: "",
      });
    }
  }

  function clearFilters() {
    update({ type: "", status: "", year: "" });
    input.current?.focus();
  }

  function goTo(number: number) {
    update({ page: number === 1 ? "" : String(number) });
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <section aria-label="PhilGEPS records">
      <div
        role="group"
        aria-label="Record type"
        className="flex gap-5 border-b border-line sm:gap-8"
      >
        {views.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => switchView(id)}
            className={cn(
              "-mb-px inline-flex min-h-12 items-center gap-2 border-b-[3px] py-2 text-sm font-semibold sm:text-base",
              view === id
                ? "border-link text-link"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {label}
            <span
              className={cn(
                "rounded-md px-2 py-0.5 text-xs tabular-nums",
                view === id ? "bg-primary-50" : "bg-surface",
              )}
            >
              {noticeOptions[id].count.toLocaleString("en-PH")}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        <strong className="font-medium text-ink">
          Published{" "}
          {isAward
            ? procurementSnapshot.awardCoverage
            : procurementSnapshot.bidCoverage}
          .
        </strong>{" "}
        {isAward
          ? "Contract amounts come from award notices. They do not confirm payment."
          : "Open a bid to see any linked awards."}{" "}
        We assume pesos because the files omit currency codes.{" "}
        <a href="#sources" className="font-medium text-link hover:underline">
          Sources and limits
        </a>
      </p>
      <div
        role="search"
        aria-label="Procurement records"
        className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-[minmax(0,1fr)_10rem_13rem_14rem]"
      >
        <label className="relative col-span-full flex items-center lg:col-span-1">
          <Search
            className="pointer-events-none absolute left-3.5 size-5 text-muted"
            aria-hidden
          />
          <input
            ref={input}
            type="search"
            name="q"
            maxLength={150}
            aria-label="Search titles, references or suppliers"
            placeholder="Title, reference or supplier…"
            autoComplete="off"
            className="min-h-12 w-full rounded-lg border border-slate-500 px-11 text-base text-ink placeholder:text-muted hover:border-link"
            value={query}
            onChange={(event) => update({ q: event.target.value })}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-0.5 flex size-11 items-center justify-center rounded-lg text-muted hover:text-ink"
              onClick={() => {
                update({ q: "" });
                input.current?.focus();
              }}
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </label>
        <FilterSelect
          year
          name="year"
          className="h-full w-full max-sm:text-sm"
          aria-label="Publication year"
          value={year}
          onChange={(event) => update({ year: event.target.value })}
        >
          <option value="">All years</option>
          {year && !years.includes(year) ? (
            <option value={year}>{year}</option>
          ) : null}
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </FilterSelect>
        <FilterSelect
          name="status"
          className="h-full w-full max-sm:text-sm max-[360px]:pr-7"
          aria-label="Notice status"
          value={status}
          onChange={(event) => update({ status: event.target.value })}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </FilterSelect>
        <div className="col-span-2 grid min-w-0 sm:col-span-1">
          <FilterSelect
            name="type"
            className="h-full w-full max-sm:text-sm"
            aria-label="Classification"
            value={type}
            onChange={(event) => update({ type: event.target.value })}
          >
            <option value="">All classifications</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t === "Goods - General Support Services"
                  ? "Support services"
                  : t}
              </option>
            ))}
          </FilterSelect>
        </div>
      </div>

      <div className="my-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-4 text-sm">
          <h2
            ref={resultsHeading}
            tabIndex={-1}
            className="py-2 font-ui text-sm font-medium tabular-nums"
          >
            <span role="status" aria-live="polite">
              {pages > 1 ? `${start + 1}–${start + results.length} of ` : ""}
              {count.toLocaleString("en-PH")} {isAward ? "award" : "bid notice"}
              {count !== 1 ? "s" : ""}
            </span>
          </h2>
          {filtering && count > 0 ? (
            <button
              type="button"
              className="min-h-11 font-semibold text-link hover:underline"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          ) : null}
        </div>
        <FilterSelect
          name="sort"
          aria-label="Sort results"
          className="text-sm"
          value={sort}
          onChange={(event) => update({ sort: event.target.value })}
        >
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount">
            {isAward ? "Highest contract amount" : "Highest budget"}
          </option>
        </FilterSelect>
      </div>

      {count ? (
        <>
          <div
            aria-hidden
            className="hidden grid-cols-[8.5rem_minmax(0,1fr)_9rem_8.5rem_1rem] gap-4 rounded-t-lg bg-surface px-3 py-3 text-xs font-semibold text-muted md:grid"
          >
            <span>Published</span>
            <span>
              {isAward ? "Purchase and supplier" : "Bid and category"}
            </span>
            <span className="text-right">
              {isAward ? "Contract amount" : "Approved budget"}
            </span>
            <span className="text-right">
              {isAward ? "Award status" : "Bid status"}
            </span>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {results.map((notice) => (
              <li key={view + notice.reference}>
                <ProcurementNotice notice={notice} single={count === 1} />
              </li>
            ))}
          </ul>
          {pages > 1 ? (
            <nav
              aria-label="Results pages"
              className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-5"
            >
              <Button
                variant="secondary"
                size="sm"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => goTo(page - 1)}
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span className="hidden sm:inline">Previous</span>
              </Button>
              <FilterSelect
                name="page"
                aria-label="Page"
                value={page}
                className="text-sm tabular-nums"
                onChange={(event) => goTo(Number(event.target.value))}
              >
                {Array.from({ length: pages }, (_, i) => (
                  <option key={i} value={i + 1}>
                    Page {i + 1} of {pages}
                  </option>
                ))}
              </FilterSelect>
              <Button
                variant="secondary"
                size="sm"
                aria-label="Next page"
                disabled={page === pages}
                onClick={() => goTo(page + 1)}
              >
                <span className="hidden sm:inline">Next</span>
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={SearchX}
          title={isAward ? "No matching awards" : "No matching bids"}
          description={
            year && !years.includes(year)
              ? `This archive has no ${isAward ? "awards" : "bid notices"} published in ${year}.`
              : "Try a shorter title or a reference number. Some awards have no matching bid reference."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                onClick={
                  filtering
                    ? clearFilters
                    : () => {
                        update({ q: "" });
                        input.current?.focus();
                      }
                }
              >
                {filtering ? "Clear filters" : "Clear search"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => switchView(isAward ? "bids" : "awards")}
              >
                {isAward ? "Search bid notices" : "Search awards"}
              </Button>
            </div>
          }
        />
      )}
    </section>
  );
}
