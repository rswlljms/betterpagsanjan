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
  > & {
    endingCashPhp?: number;
    netCashChangePhp?: number;
  };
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
      label: `${income} & expenses`,
      caption: `${income.toLowerCase()} and expenses`,
      columns: [income, expenses] as const,
      mode: "bars" as const,
      keys: ["incomePhp", "expensesPhp"] as const,
    },
    {
      label: "Assets & liabilities",
      caption: "assets and liabilities",
      columns: ["Assets", "Liabilities"] as const,
      mode: "bars" as const,
      keys: ["assetsPhp", "liabilitiesPhp"] as const,
    },
    {
      label: "Cash flow",
      caption: "ending cash and net cash flow",
      columns: ["Ending cash", "Net change"] as const,
      mode: "cash" as const,
      keys: ["endingCashPhp", "netCashChangePhp"] as const,
    },
  ] as const;

  const current = views[index];
  const max = Math.max(
    1,
    ...visible.flatMap(({ municipalFinance }) =>
      current.mode === "cash"
        ? [municipalFinance.endingCashPhp ?? 0]
        : current.keys.map((key) => municipalFinance[key]),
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
        className="grid grid-cols-3 rounded-lg bg-surface p-1"
      >
        {views.map((view, i) => (
          <button
            type="button"
            key={view.label}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "min-h-11 rounded-md px-2 py-1 text-xs leading-snug font-semibold sm:text-sm",
              i === index
                ? "bg-link text-white"
                : "text-graphite hover:bg-primary-100",
            )}
          >
            {view.label}
          </button>
        ))}
      </div>
      <table className="mt-2 w-full table-fixed text-right text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">
          Municipal {current.caption} in Philippine pesos, {start}–{end(period)}
          . Open a year for its COA report.
        </caption>
        <thead>
          <tr className="text-muted">
            <th scope="col" className="w-13 py-2 text-left font-medium sm:w-18">
              Year
            </th>
            {current.columns.map((column) => (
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
                  href={`/transparency/${slug}${current.mode === "cash" ? "#cash-flow" : ""}`}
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
              {current.mode === "cash" ? (
                <>
                  <td className="pl-2 sm:pl-5">
                    {municipalFinance.endingCashPhp !== undefined ? (
                      <>
                        {formatPesos(municipalFinance.endingCashPhp)}
                        <span
                          aria-hidden
                          className="mt-1 block h-1.5 rounded-sm bg-slate-100"
                        >
                          <span
                            className="block h-full rounded-sm bg-link"
                            style={{
                              width: `${(100 * municipalFinance.endingCashPhp) / max}%`,
                            }}
                          />
                        </span>
                      </>
                    ) : (
                      <span className="text-muted">
                        —<span className="sr-only"> Not published by COA</span>
                      </span>
                    )}
                  </td>
                  <td className="pl-2 sm:pl-5">
                    {municipalFinance.netCashChangePhp !== undefined ? (
                      <span
                        className={
                          municipalFinance.netCashChangePhp < 0
                            ? "font-medium text-amber-900"
                            : "font-medium text-ink"
                        }
                      >
                        {municipalFinance.netCashChangePhp > 0 ? "+" : ""}
                        {formatPesos(municipalFinance.netCashChangePhp)}
                      </span>
                    ) : (
                      <span className="text-muted">
                        —<span className="sr-only"> Not published by COA</span>
                      </span>
                    )}
                  </td>
                </>
              ) : (
                current.keys.map((key, i) => (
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
                ))
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        {current.mode === "cash"
          ? start === 2002
            ? "COA did not publish per-municipality cash flows for 2002. Open 2003–2007 for operating, investing, and financing breakdowns."
            : "Ending cash bars share one scale for the period shown. Negative net change means net cash outflow."
          : start === 2002
            ? "COA lists financial expenses and deferred credits separately. Open a year for those amounts."
            : "Open a year for the full breakdown and COA report. Both columns use the same scale."}
      </p>
    </div>
  );
}
