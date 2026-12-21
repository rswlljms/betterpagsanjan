"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { FilterSelect } from "@/components/ui/filter-select";
import { formatPesos } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MunicipalFinance } from "@/types/civic";

interface TrendRow {
  year: string;
  slug: string;
  municipalFinance: Pick<
    MunicipalFinance,
    "incomePhp" | "expensesPhp" | "assetsPhp" | "liabilitiesPhp"
  >;
}

// COA separated financial expenses through 2007, changed the income column
// to revenue in 2015, and began showing net assistance separately in 2020.
const periods = [2020, 2015, 2008, 2002];

/** Both columns share a zero baseline and scale. The text gives the exact amounts. */
export function FinanceTrend({ reports }: { reports: TrendRow[] }) {
  const [index, setIndex] = useState(0);
  const [period, setPeriod] = useState(0);
  const start = periods[period];
  const end = (i: number) =>
    i === 0 ? Number(reports[0].year) : periods[i - 1] - 1;
  const visible = reports.filter(
    ({ year }) => Number(year) >= start && Number(year) <= end(period),
  );
  const income = start >= 2015 ? "Revenue" : "Income";
  const expenses = start === 2002 ? "Operating expenses" : "Expenses";
  const views = [
    {
      title: `${income} and expenses`,
      columns: [income, expenses],
      keys: ["incomePhp", "expensesPhp"],
    },
    {
      title: "Assets and liabilities",
      columns: ["Assets", "Liabilities"],
      keys: ["assetsPhp", "liabilitiesPhp"],
    },
  ] as const;
  const { title, columns, keys } = views[index];
  const max = Math.max(
    ...visible.flatMap(({ municipalFinance }) =>
      keys.map((key) => municipalFinance[key]),
    ),
  );

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base sm:text-lg">Compare years</h3>
        <FilterSelect
          year
          name="period"
          aria-label="Years to compare"
          value={period}
          onChange={(event) => setPeriod(Number(event.target.value))}
        >
          {periods.map((year, i) => (
            <option key={year} value={i}>
              {year}–{end(i)}
            </option>
          ))}
        </FilterSelect>
      </div>
      <div
        role="group"
        aria-label="Compare annual figures"
        className="flex rounded-lg bg-surface p-1"
      >
        {views.map((view, i) => (
          <button
            type="button"
            key={view.title}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "min-h-11 flex-1 rounded-md px-2 py-1 text-sm leading-snug font-semibold",
              i === index
                ? "bg-link text-white"
                : "text-graphite hover:bg-primary-100",
            )}
          >
            {view.title}
          </button>
        ))}
      </div>
      <table className="mt-2 w-full table-fixed text-right text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">
          Municipal {title.toLowerCase()} in Philippine pesos, {start}–
          {end(period)}. Open a year for its COA report.
        </caption>
        <thead>
          <tr className="text-muted">
            <th scope="col" className="w-13 py-2 text-left font-medium sm:w-18">
              Year
            </th>
            {columns.map((column) => (
              <th key={column} scope="col" className="font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-y border-line">
          {visible.map(({ year, slug, municipalFinance }) => (
            <tr key={year}>
              <th scope="row" className="text-left">
                <Link
                  href={`/transparency/${slug}`}
                  prefetch={false}
                  className="inline-flex min-h-11 min-w-11 items-center gap-0.5 font-semibold text-link underline underline-offset-2"
                >
                  {year}
                  <span className="sr-only"> municipal finances</span>
                  <ArrowUpRight
                    className="hidden size-3.5 sm:block"
                    aria-hidden
                  />
                </Link>
              </th>
              {keys.map((key, i) => (
                <td key={key} className="pl-2 sm:pl-5">
                  {formatPesos(municipalFinance[key])}
                  <span
                    aria-hidden
                    className="mt-1 block h-1.5 rounded-sm bg-slate-100"
                  >
                    <span
                      className={cn(
                        "block h-full rounded-sm",
                        i === 0 ? "bg-link" : "bg-accent-700",
                      )}
                      style={{
                        width: `${(100 * municipalFinance[key]) / max}%`,
                      }}
                    />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        {start === 2002
          ? "COA lists financial expenses and deferred credits separately. Open a year for those amounts."
          : "Open a year for the full breakdown and COA report. Both columns use the same scale."}
      </p>
    </div>
  );
}
