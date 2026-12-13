import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return <div aria-hidden className={cn("rounded bg-slate-200", className)} />;
}

/**
 * Placeholder cards for client filters while URL parameters resolve.
 * Decorative bars are hidden from assistive technology; the
 * wrapping `role="status"` announces the loading text instead.
 */
export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading content"
      className="animate-pulse"
    >
      <span className="sr-only">Loading content…</span>
      <div aria-hidden className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="rounded-lg border border-line bg-white p-5"
          >
            <Bar className="h-4 w-2/3" />
            <Bar className="mt-3 h-3 w-full" />
            <Bar className="mt-2 h-3 w-5/6" />
            <Bar className="mt-4 h-8 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Placeholder ledger for client-filtered category-anchored lists while
 * URL parameters resolve (e.g., `/transparency`).
 */
export function LedgerSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading records"
      className="animate-pulse"
    >
      <span className="sr-only">Loading records…</span>
      <div
        aria-hidden
        className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[1fr_15rem_11rem]"
      >
        <Bar className="col-span-2 h-12 rounded-lg md:col-span-1" />
        <Bar className="h-12 rounded-lg" />
        <Bar className="h-12 rounded-lg" />
      </div>
      <Bar aria-hidden className="mt-5 h-4 w-56" />
      <div
        aria-hidden
        className="mt-5 grid border-t border-slate-300 pt-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]"
      >
        <div>
          <Bar className="h-5 w-28" />
          <Bar className="mt-2 h-3 w-40" />
        </div>
        <div className="mt-4 divide-y divide-line sm:mt-0">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="py-4 first:pt-0">
              <Bar className="h-3 w-36" />
              <Bar className="mt-2.5 h-5 w-3/4" />
              <Bar className="mt-2 h-3 w-full" />
              <Bar className="mt-1.5 h-3 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
