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
