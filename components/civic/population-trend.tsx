import { cn } from "@/lib/utils";

export interface TrendPoint {
  year: string;
  population: number;
  context: string;
}

interface PopulationTrendProps {
  points: TrendPoint[];
  /** Render without outer top margin when placed inside a grid pane. */
  embedded?: boolean;
  /** Optional source caption displayed beneath the data table. */
  sourceCaption?: string;
  className?: string;
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-PH");
}

function formatChange(current: number, previous: number): string {
  const diff = current - previous;
  const sign = diff >= 0 ? "+" : "";
  const pct = ((diff / previous) * 100).toFixed(1);
  return `${sign}${formatNumber(diff)} (${sign}${pct}%)`;
}

/**
 * Census population trend: zero-based proportional bars for sighted scanning
 * (`aria-hidden`) paired with a full accessible data table carrying the same
 * figures, intercensal change, and cumulative change across the span.
 * No chart library — three verified census points are clearer as bars + table.
 */
export function PopulationTrend({
  points,
  embedded = false,
  sourceCaption,
  className,
}: PopulationTrendProps) {
  if (points.length === 0) return null;

  const max = Math.max(...points.map((point) => point.population));
  const first = points[0];
  const latest = points[points.length - 1];
  const hasSpan = points.length >= 2 && first.population > 0;

  return (
    <section
      aria-labelledby="population-trend-heading"
      className={cn(!embedded && "mt-10", className)}
    >
      <h2
        id="population-trend-heading"
        className="text-xl tracking-tight text-ink sm:text-2xl"
      >
        Census population trend
      </h2>
      <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-muted">
        Pagsanjan’s official population across the last three PSA censuses.
        Change is measured between censuses, not annualized.
      </p>

      <div aria-hidden="true" className="mt-5 space-y-3">
        {points.map((point, index) => {
          const previous = index > 0 ? points[index - 1] : undefined;
          const isLatest = index === points.length - 1;
          const widthPct = Math.max((point.population / max) * 100, 12);

          return (
            <div
              key={point.year}
              className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 sm:grid-cols-[2.75rem_minmax(0,1fr)_8.25rem]"
            >
              <span
                className={cn(
                  "text-sm tabular-nums",
                  isLatest
                    ? "font-semibold text-ink"
                    : "font-medium text-muted",
                )}
              >
                {point.year}
              </span>
              <div className="h-8 overflow-hidden rounded-md bg-slate-100">
                <div
                  className={cn(
                    "flex h-full items-center justify-end rounded-md px-2.5",
                    isLatest ? "bg-primary-700" : "bg-muted",
                  )}
                  style={{ width: `${widthPct}%` }}
                >
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {formatNumber(point.population)}
                  </span>
                </div>
              </div>
              <span className="col-start-2 text-xs text-muted tabular-nums sm:col-start-3 sm:text-right">
                {previous
                  ? formatChange(point.population, previous.population)
                  : "Baseline census"}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 overflow-x-auto overscroll-x-contain rounded-xl border border-line bg-white">
        <table className="w-full text-sm">
          <caption className="sr-only">
            Census population of Pagsanjan with intercensal change from{" "}
            {first.year} to {latest.year}
          </caption>
          <thead>
            <tr className="border-b border-line bg-surface text-left">
              <th
                scope="col"
                className="px-3 py-3 text-xs font-semibold text-muted sm:px-4"
              >
                Census release
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right text-xs font-semibold text-muted sm:px-4"
              >
                Population
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-right text-xs font-semibold text-muted sm:px-4"
              >
                Intercensal change
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {points.map((point, index) => {
              const previous = index > 0 ? points[index - 1] : undefined;
              const isLatest = index === points.length - 1;
              return (
                <tr key={point.year}>
                  <td className="px-3 py-3 align-top sm:px-4">
                    <span
                      className={cn(
                        "block tabular-nums",
                        isLatest
                          ? "font-semibold text-ink"
                          : "font-medium text-graphite",
                      )}
                    >
                      {point.year}
                    </span>
                    {point.context ? (
                      <span className="mt-0.5 block text-xs leading-snug text-muted">
                        {point.context}
                      </span>
                    ) : null}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-3 text-right align-top tabular-nums whitespace-nowrap sm:px-4",
                      isLatest ? "font-semibold text-ink" : "text-graphite",
                    )}
                  >
                    {formatNumber(point.population)}
                  </td>
                  <td className="px-3 py-3 text-right align-top text-graphite tabular-nums whitespace-nowrap sm:px-4">
                    {previous
                      ? formatChange(point.population, previous.population)
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {hasSpan ? (
            <tfoot>
              <tr className="border-t border-line bg-surface">
                <th
                  scope="row"
                  className="px-3 py-2.5 text-left text-xs font-semibold text-ink sm:px-4"
                >
                  Total change ({first.year}–{latest.year})
                </th>
                <td className="px-3 py-2.5 text-right text-xs font-semibold text-ink tabular-nums whitespace-nowrap sm:px-4">
                  {formatNumber(latest.population)}
                </td>
                <td className="px-3 py-2.5 text-right text-xs font-semibold text-ink tabular-nums whitespace-nowrap sm:px-4">
                  {formatChange(latest.population, first.population)}
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>

      {sourceCaption ? (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {sourceCaption}
        </p>
      ) : null}
    </section>
  );
}
