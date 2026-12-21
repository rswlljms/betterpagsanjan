"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ExternalLink, Search, SearchX } from "lucide-react";
import { EmptyState } from "@/components/civic/empty-state";
import { FilterSelect } from "@/components/ui/filter-select";
import { formatMonthYear } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Announcement } from "@/types/civic";

type Post = Announcement & { publisher?: string };

const monthDay = new Intl.DateTimeFormat("en-PH", {
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function searchable(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function AnnouncementRow({ item }: { item: Post }) {
  return (
    <li>
      <details className="group" id={item.id}>
        <summary className="flex min-h-20 list-none items-center gap-4 py-4 hover:text-link group-open:text-link [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <span className="text-base leading-snug font-semibold text-pretty sm:text-lg">
              {item.title}
            </span>
            <span className="text-sm font-medium text-muted lg:shrink-0">
              {item.category ?? item.kind ?? "Announcement"}
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 text-link transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <div className="max-w-[72ch] pb-5">
          <p className="leading-relaxed text-graphite">{item.summary}</p>
          <div className="mt-2 text-sm text-muted">
            {item.sourceUrl && (
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
              >
                {item.publisher ?? "Official source"} · Read original post
                <span className="sr-only"> — {item.title}</span>
                <ExternalLink aria-hidden className="size-4 shrink-0" />
              </a>
            )}
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              <span>
                Published{" "}
                <time dateTime={item.date}>{formatMonthYear(item.date)}</time>
              </span>
              <span>
                Last checked{" "}
                <time dateTime={item.lastChecked}>
                  {formatMonthYear(item.lastChecked)}
                </time>
              </span>
            </p>
          </div>
        </div>
      </details>
    </li>
  );
}

export function AnnouncementList({ items }: { items: Post[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [month, setMonth] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const topics = [
    ...new Set(items.flatMap((item) => (item.category ? [item.category] : []))),
  ].sort();
  const months = [...new Set(items.map((item) => item.date.slice(0, 7)))];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q") ?? "";
    const topicParam = params.get("topic") ?? "";
    const monthParam = params.get("month") ?? "";
    if (qParam) setQuery(qParam);
    if (topicParam && items.some((item) => item.category === topicParam)) {
      setTopic(topicParam);
    }
    if (
      monthParam &&
      items.some((item) => item.date.slice(0, 7) === monthParam)
    ) {
      setMonth(monthParam);
    }
  }, [items]);

  function updateFilters(next: {
    query?: string;
    topic?: string;
    month?: string;
  }) {
    const nextQuery = next.query ?? query;
    const nextTopic = next.topic ?? topic;
    const nextMonth = next.month ?? month;
    setQuery(nextQuery);
    setTopic(nextTopic);
    setMonth(nextMonth);
    const url = new URL(window.location.href);
    if (nextQuery) url.searchParams.set("q", nextQuery);
    else url.searchParams.delete("q");
    if (nextTopic) url.searchParams.set("topic", nextTopic);
    else url.searchParams.delete("topic");
    if (nextMonth) url.searchParams.set("month", nextMonth);
    else url.searchParams.delete("month");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  const words = searchable(query).trim().split(/\s+/);
  const groups = new Map<string, Post[]>();
  let count = 0;

  for (const item of items) {
    if (topic && item.category !== topic) continue;
    if (!item.date.startsWith(month)) continue;
    const text = searchable(
      [item.title, item.category, item.summary, item.kind].join(" "),
    );
    if (!words.every((word) => text.includes(word))) continue;
    const group = groups.get(item.date) ?? [];
    group.push(item);
    groups.set(item.date, group);
    count++;
  }

  function reset() {
    updateFilters({ query: "", topic: "", month: "" });
  }

  // Homepage and site search links point directly to a summary.
  useEffect(() => {
    function revealPost() {
      const id = window.location.hash.slice(1);
      if (!items.some((item) => item.id === id)) return;
      if (!document.getElementById(id)) {
        setQuery("");
        setTopic("");
        setMonth("");
      }
      requestAnimationFrame(() => {
        const post = document.getElementById(id);
        if (post instanceof HTMLDetailsElement) {
          post.open = true;
          post.scrollIntoView({ block: "start" });
        }
      });
    }

    revealPost();
    window.addEventListener("hashchange", revealPost);
    return () => window.removeEventListener("hashchange", revealPost);
  }, [items]);

  return (
    <>
      <div
        role="search"
        aria-label="Announcements"
        className={cn(
          "grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[1fr_16rem_11.5rem]",
          (month || topic) && "max-sm:[&>span]:col-span-2",
        )}
      >
        <label className="relative col-span-2 flex items-center md:col-span-1">
          <Search
            className="pointer-events-none absolute left-4 size-5 text-link"
            aria-hidden
          />
          <input
            ref={search}
            name="q"
            type="search"
            autoComplete="off"
            aria-label="Search announcements"
            placeholder="Search announcements…"
            value={query}
            onChange={(e) => updateFilters({ query: e.target.value })}
            className="min-h-12 w-full rounded-lg border border-slate-500 bg-white pr-3 pl-12 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link"
          />
        </label>
        <FilterSelect
          name="topic"
          aria-label="Topic"
          value={topic}
          onChange={(e) => updateFilters({ topic: e.target.value })}
          className="h-full w-full max-[360px]:pr-7 max-[360px]:text-sm"
        >
          <option value="">All topics</option>
          {topics.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </FilterSelect>
        <FilterSelect
          year
          name="month"
          aria-label="Publication month"
          value={month}
          onChange={(e) => updateFilters({ month: e.target.value })}
          className="h-full w-full max-[360px]:pr-7 max-[360px]:text-sm"
        >
          <option value="">All months</option>
          {months.map((value) => (
            <option key={value} value={value}>
              {formatMonthYear(value)}
            </option>
          ))}
        </FilterSelect>
      </div>
      <div className="flex min-h-14 items-center justify-between gap-3 text-sm text-muted">
        <p role="status">
          <span className="font-medium text-ink">
            {count} {count === 1 ? "announcement" : "announcements"}
          </span>{" "}
          by publication date
        </p>
        {(query || month || topic) && (
          <button
            type="button"
            className="min-h-11 shrink-0 font-semibold text-link hover:underline"
            onClick={() => {
              reset();
              search.current?.focus();
            }}
          >
            Clear all
          </button>
        )}
      </div>
      {count === 0 && (
        <EmptyState
          icon={SearchX}
          title="No matching announcements"
          description="Try another keyword, select a different topic or month, or clear all filters."
        />
      )}
      {[...groups].map(([date, posts]) => (
        <section
          key={date}
          className="grid items-start border-t border-slate-300 pt-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:pt-0 lg:grid-cols-[14rem_minmax(0,1fr)]"
        >
          <h2 className="text-base tracking-tight text-link sm:py-4 sm:text-xl">
            <time dateTime={date}>
              {monthDay.format(new Date(date))}
              <span className="sm:hidden">, </span>
              <span className="sm:block sm:font-ui sm:text-sm sm:font-medium sm:tracking-normal sm:text-muted">
                {date.slice(0, 4)}
              </span>
            </time>
          </h2>
          <ul className="divide-y divide-line">
            {posts.map((item) => (
              <AnnouncementRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
