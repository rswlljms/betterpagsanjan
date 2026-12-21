"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, SearchX, X } from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { ProjectCard } from "@/components/civic/project-card";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { dpwhArchive, dpwhProjects } from "@/data/projects/dpwh";
import {
  appropriations,
  projects,
  projectStatusLabels,
} from "@/data/projects/projects";
import {
  findProjects,
  projectStatuses,
  projectYears,
  workTypes,
} from "@/lib/project-finder";
import { cn } from "@/lib/utils";
import type { PublicProject } from "@/types/civic";

const datasets = [
  { id: "", label: "All", count: projects.length },
  {
    id: "implementations",
    label: "DPWH contracts",
    count: dpwhProjects.length,
  },
  {
    id: "appropriations",
    label: "Appropriations",
    count: appropriations.length,
  },
];
const batchSize = 9;

function ProjectGroup({
  items,
  contracts = false,
  shown,
  onShowMore,
}: {
  items: PublicProject[];
  contracts?: boolean;
  shown: number;
  onShowMore: (count: number) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  if (!items.length) return null;
  const title = contracts ? "DPWH contracts" : "National appropriations";
  const limit =
    Number.isSafeInteger(shown) && shown >= batchSize && shown <= items.length
      ? shown
      : batchSize;
  const remaining = items.length - limit;
  return (
    <section aria-label={title} className="border-t border-line pt-5">
      <h2 className="text-xl tracking-tight text-ink sm:text-2xl">
        {title}
        <span className="ml-2 font-ui text-sm font-medium text-muted tabular-nums">
          ({items.length})
        </span>
      </h2>
      <p className="mt-1.5 max-w-[76ch] text-sm leading-relaxed text-muted">
        {contracts
          ? `Status and progress come from the ${dpwhArchive} archive. Open a contract for its source document and a link to DPWH for updates.`
          : "These records show authorized national funding. Construction status and payments require separate evidence."}
      </p>
      <ul
        ref={list}
        className="mt-5 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.slice(0, limit).map((project) => (
          <li key={project.id} className="min-w-0">
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      {remaining > 0 ? (
        <div className="mt-5 text-center">
          <Button
            variant="secondary"
            onClick={() => {
              onShowMore(Math.min(items.length, limit + batchSize));
              requestAnimationFrame(() =>
                list.current?.children[limit]?.querySelector("a")?.focus(),
              );
            }}
          >
            Show {Math.min(batchSize, remaining)} more{" "}
            {contracts ? "contracts" : "appropriations"}
            <ChevronDown className="size-4" aria-hidden />
          </Button>
        </div>
      ) : null}
    </section>
  );
}

export function ProjectFinder() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.toString());
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setSearch(params.toString()), [params]);

  const query = useMemo(() => new URLSearchParams(search), [search]);
  const { filters, contracts, funding } = useMemo(
    () => findProjects(query),
    [query],
  );
  const { q, dataset, year, status, type } = filters;
  const total = contracts.length + funding.length;
  const filtering = Boolean(dataset || year || status || type);

  function replace(url: URL) {
    url.hash = "";
    setSearch(url.searchParams.toString());
    window.history.replaceState(null, "", url);
  }

  function showMore(group: "contracts" | "funding", count: number) {
    const url = new URL(window.location.href);
    url.searchParams.set(group, String(count));
    replace(url);
  }

  function update(next: Partial<typeof filters>) {
    const url = new URL(window.location.href);
    url.searchParams.delete("contracts");
    url.searchParams.delete("funding");
    for (const [field, value] of Object.entries({ ...filters, ...next })) {
      if (value) url.searchParams.set(field, value);
      else url.searchParams.delete(field);
    }
    replace(url);
  }

  function clearFilters() {
    update({ dataset: "", year: "", status: "", type: "" });
    input.current?.focus();
  }

  function clearSearch() {
    update({ q: "" });
    input.current?.focus();
  }

  return (
    <div>
      <div
        role="group"
        aria-label="Project records"
        className="flex items-stretch gap-x-3 border-b border-line sm:gap-x-7"
      >
        {datasets.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === dataset}
            onClick={() => {
              if (dataset === id) return;
              update({
                dataset: id,
                status:
                  id === "appropriations" ||
                  (id === "implementations" && status === "planned")
                    ? ""
                    : status,
                type: id === "appropriations" ? "" : type,
              });
            }}
            className={cn(
              "-mb-px inline-flex min-h-12 min-w-11 flex-wrap items-center justify-center gap-x-2 border-b-[3px] py-2 text-sm font-semibold sm:text-base",
              dataset === id
                ? "border-link text-link"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {label}
            <span
              className={cn(
                "rounded-md px-2 py-0.5 text-xs tabular-nums max-sm:sr-only",
                dataset === id ? "bg-primary-50" : "bg-surface",
              )}
            >
              {count}
            </span>
          </button>
        ))}
      </div>
      <div
        role="search"
        aria-label="Project directory"
        className={cn(
          "mt-5 grid grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] gap-2 sm:gap-3",
          dataset === "appropriations"
            ? "sm:grid-cols-[1fr_11rem]"
            : "sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_9rem_12rem_16rem]",
        )}
      >
        <label
          className={cn(
            "relative col-span-full flex items-center",
            dataset === "appropriations" ? "sm:col-span-1" : "lg:col-span-1",
          )}
        >
          <Search
            className="pointer-events-none absolute left-3.5 size-5 text-muted"
            aria-hidden
          />
          <input
            id="project-search"
            aria-label="Search projects"
            name="q"
            type="search"
            maxLength={150}
            autoComplete="off"
            ref={input}
            value={q}
            onChange={(event) => update({ q: event.target.value })}
            placeholder={
              dataset === "appropriations"
                ? "Project or location…"
                : "Project, contractor or ID…"
            }
            className="min-h-12 w-full rounded-lg border border-slate-500 px-11 text-base text-ink placeholder:text-muted hover:border-link"
          />
          {q ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-0.5 flex size-11 items-center justify-center rounded-lg text-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </label>
        <div
          className={cn(
            "grid min-w-0",
            dataset === "appropriations" && "col-span-full sm:col-span-1",
          )}
        >
          <FilterSelect
            year
            name="year"
            aria-label="Record year"
            className="h-full w-full max-sm:text-sm max-[360px]:pr-7"
            value={year}
            onChange={(event) => update({ year: event.target.value })}
          >
            <option value="">All years</option>
            {projectYears.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </FilterSelect>
        </div>
        {dataset !== "appropriations" ? (
          <>
            <FilterSelect
              name="status"
              aria-label="Status"
              className="h-full w-full max-sm:text-sm max-[360px]:pr-7"
              value={status}
              onChange={(event) => update({ status: event.target.value })}
            >
              <option value="">All statuses</option>
              {projectStatuses
                .filter((s) => !dataset || s !== "planned")
                .map((item) => (
                  <option key={item} value={item}>
                    {projectStatusLabels[item]}
                  </option>
                ))}
            </FilterSelect>
            <div className="col-span-full grid min-w-0 sm:col-span-1">
              <FilterSelect
                name="type"
                aria-label="DPWH work type"
                className="h-full w-full max-sm:text-sm"
                value={type}
                onChange={(event) => update({ type: event.target.value })}
              >
                <option value="">All work types</option>
                {workTypes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </FilterSelect>
            </div>
          </>
        ) : null}
      </div>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 text-sm">
        <p role="status" className="font-medium text-ink tabular-nums">
          {total} {total === 1 ? "record" : "records"} found
        </p>
        {filtering && total > 0 ? (
          <button
            type="button"
            className="min-h-11 font-semibold text-link hover:underline"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        ) : null}
      </div>
      {total > 0 ? (
        <div className="space-y-9">
          <ProjectGroup
            items={contracts}
            contracts
            shown={Number(query.get("contracts"))}
            onShowMore={(count) => showMore("contracts", count)}
          />
          <ProjectGroup
            items={funding}
            shown={Number(query.get("funding"))}
            onShowMore={(count) => showMore("funding", count)}
          />
        </div>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No projects match your search"
          description="Try a different year, location or contract ID."
          action={
            <Button
              variant="secondary"
              onClick={filtering ? clearFilters : clearSearch}
            >
              {filtering ? "Clear filters" : "Clear search"}
            </Button>
          }
        />
      )}
    </div>
  );
}
