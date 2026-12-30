"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ExternalLink,
  Info,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { ProjectCard } from "@/components/civic/project-card";
import { Button, buttonStyles } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  dpwhArchive,
  dpwhArchiveStatus,
  dpwhProjects,
} from "@/data/projects/dpwh";
import {
  appropriations,
  projects,
  projectStatusLabels,
} from "@/data/projects/projects";
import {
  HGAB_METHODOLOGY_NOTICE,
  HGAB_METHODOLOGY_URL,
  proposedProjects,
} from "@/data/projects/proposals";
import { getSource } from "@/data/sources";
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
    label: "GAA appropriations",
    count: appropriations.length,
  },
  {
    id: "proposals",
    label: "FY2027 proposals",
    count: proposedProjects.length,
  },
];
const batchSize = 9;

type ProjectGroupKind = "contracts" | "funding" | "proposals";

const groupMeta: Record<
  ProjectGroupKind,
  { title: string; moreLabel: string }
> = {
  contracts: {
    title: "DPWH contracts",
    moreLabel: "contracts",
  },
  funding: {
    title: "National appropriations (GAA)",
    moreLabel: "appropriations",
  },
  proposals: {
    title: "Proposed projects — FY2027 NEP & House Bill 10858",
    moreLabel: "proposals",
  },
};

function ProjectGroup({
  items,
  kind,
  shown,
  onShowMore,
  onViewFy2026Gaa,
}: {
  items: PublicProject[];
  kind: ProjectGroupKind;
  shown: number;
  onShowMore: (count: number) => void;
  onViewFy2026Gaa?: () => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  if (!items.length) return null;
  const { title, moreLabel } = groupMeta[kind];
  const limit =
    Number.isSafeInteger(shown) && shown >= batchSize && shown <= items.length
      ? shown
      : batchSize;
  const remaining = items.length - limit;
  const dpwhPortalUrl = getSource("dpwh-transparency")?.url;

  return (
    <section aria-label={title} className="border-t border-line pt-5">
      <h2 className="text-xl tracking-tight text-ink sm:text-2xl">
        {title}
        <span className="ml-2 font-ui text-sm font-medium text-muted tabular-nums">
          ({items.length})
        </span>
      </h2>
      {kind === "contracts" ? (
        <>
          <p className="mt-1.5 max-w-[76ch] text-sm leading-relaxed text-muted">
            Status and progress come from the {dpwhArchive} archive (
            {dpwhArchiveStatus.coveredYears}). Open a contract for its source
            document and a link to DPWH for updates.
          </p>
          <div className="mt-3 max-w-[76ch] rounded-lg border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-graphite">
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
              <span>{dpwhArchiveStatus.fy2026Notice}</span>
            </p>
            <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 pl-6">
              {onViewFy2026Gaa ? (
                <Link
                  href="/projects?dataset=appropriations&year=2026"
                  prefetch={false}
                  onClick={(event) => {
                    event.preventDefault();
                    onViewFy2026Gaa();
                  }}
                  className="inline-flex min-h-11 items-center font-semibold text-link hover:underline"
                >
                  View FY2026 GAA appropriations
                </Link>
              ) : null}
              {dpwhPortalUrl ? (
                <a
                  href={dpwhPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                >
                  DPWH Projects Portal (PCMA-Web)
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        </>
      ) : kind === "funding" ? (
        <p className="mt-1.5 max-w-[76ch] text-sm leading-relaxed text-muted">
          These records show authorized national funding under the General
          Appropriations Act. Construction status and payments require separate
          evidence.
        </p>
      ) : (
        <div className="mt-1.5 max-w-[76ch] text-sm leading-relaxed text-muted">
          <p>{HGAB_METHODOLOGY_NOTICE}</p>
          <a
            href={HGAB_METHODOLOGY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
          >
            BetterGov.PH methodology &amp; No allegations disclaimer
            <ExternalLink className="size-3.5 shrink-0" aria-hidden />
          </a>
        </div>
      )}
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
            Show {Math.min(batchSize, remaining)} more {moreLabel}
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
  const { filters, contracts, funding, proposals } = useMemo(
    () => findProjects(query),
    [query],
  );
  const { q, dataset, year, status, type } = filters;
  const total = contracts.length + funding.length + proposals.length;
  const filtering = Boolean(dataset || year || status || type);
  const simpleDataset = dataset === "appropriations" || dataset === "proposals";
  const isFy2026DpwhEmpty =
    total === 0 &&
    dataset === "implementations" &&
    year === "2026" &&
    !q &&
    !status &&
    !type;

  function replace(url: URL) {
    url.hash = "";
    setSearch(url.searchParams.toString());
    window.history.replaceState(null, "", url);
  }

  function showMore(group: ProjectGroupKind, count: number) {
    const url = new URL(window.location.href);
    url.searchParams.set(group, String(count));
    replace(url);
  }

  function update(next: Partial<typeof filters>) {
    const url = new URL(window.location.href);
    url.searchParams.delete("contracts");
    url.searchParams.delete("funding");
    url.searchParams.delete("proposals");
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

  function viewFy2026Gaa() {
    update({
      dataset: "appropriations",
      year: "2026",
      status: "",
      type: "",
      q: "",
    });
  }

  return (
    <div>
      <div
        role="group"
        aria-label="Project records"
        className="flex flex-wrap items-stretch gap-x-4 border-b border-line sm:gap-x-7"
      >
        {datasets.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === dataset}
            onClick={() => {
              if (dataset === id) return;
              const nextSimple = id === "appropriations" || id === "proposals";
              update({
                dataset: id,
                status:
                  nextSimple ||
                  (id === "implementations" &&
                    (status === "planned" || status === "proposed"))
                    ? ""
                    : status,
                type: nextSimple ? "" : type,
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
          simpleDataset
            ? "sm:grid-cols-[1fr_11rem]"
            : "sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_9rem_12rem_16rem]",
        )}
      >
        <label
          className={cn(
            "relative col-span-full flex items-center",
            simpleDataset ? "sm:col-span-1" : "lg:col-span-1",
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
            enterKeyHint="search"
            maxLength={150}
            autoComplete="off"
            ref={input}
            value={q}
            onChange={(event) => update({ q: event.target.value })}
            placeholder={
              dataset === "proposals"
                ? "Proposal, barangay or program…"
                : dataset === "appropriations"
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
            simpleDataset && "col-span-full sm:col-span-1",
          )}
        >
          <FilterSelect
            year
            name="year"
            aria-label="Record year"
            className="h-full w-full max-[360px]:pr-7"
            value={year}
            onChange={(event) => update({ year: event.target.value })}
          >
            <option value="">All years</option>
            {projectYears.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </FilterSelect>
        </div>
        {!simpleDataset ? (
          <>
            <FilterSelect
              name="status"
              aria-label="Status"
              className="h-full w-full max-[360px]:pr-7"
              value={status}
              onChange={(event) => update({ status: event.target.value })}
            >
              <option value="">All statuses</option>
              {projectStatuses
                .filter(
                  (s) => !dataset || (s !== "planned" && s !== "proposed"),
                )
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
                className="h-full w-full"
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
            kind="contracts"
            shown={Number(query.get("contracts"))}
            onShowMore={(count) => showMore("contracts", count)}
            onViewFy2026Gaa={viewFy2026Gaa}
          />
          <ProjectGroup
            items={funding}
            kind="funding"
            shown={Number(query.get("funding"))}
            onShowMore={(count) => showMore("funding", count)}
          />
          <ProjectGroup
            items={proposals}
            kind="proposals"
            shown={Number(query.get("proposals"))}
            onShowMore={(count) => showMore("proposals", count)}
          />
        </div>
      ) : isFy2026DpwhEmpty ? (
        <EmptyState
          icon={Info}
          title="No FY2026 DPWH implementation contracts in archive"
          description={`${dpwhArchiveStatus.fy2026Notice} Enacted FY2026 GAA appropriations are tracked separately under GAA appropriations.`}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/projects?dataset=appropriations&year=2026"
                prefetch={false}
                onClick={(event) => {
                  event.preventDefault();
                  viewFy2026Gaa();
                }}
                className={buttonStyles({ variant: "primary" })}
              >
                View FY2026 GAA appropriations
              </Link>
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          }
        />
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
