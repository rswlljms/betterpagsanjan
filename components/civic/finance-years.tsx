import Link from "next/link";
import { cn } from "@/lib/utils";
import type { TransparencyRecord } from "@/types/civic";

export function FinanceYears({
  reports,
  currentSlug,
}: {
  reports: Pick<TransparencyRecord, "slug" | "year">[];
  currentSlug?: string;
}) {
  return (
    <nav aria-label="COA annual financial reports">
      <h3 className="text-base leading-snug text-ink">
        COA annual financial reports
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Choose a year for the municipal figures and source PDF.
      </p>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.75rem,1fr))] gap-1">
        {reports.map(({ slug, year }) => (
          <li key={slug}>
            <Link
              href={`/transparency/${slug}`}
              prefetch={false}
              aria-current={slug === currentSlug ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-center rounded-md text-sm font-semibold tabular-nums hover:underline",
                slug === currentSlug
                  ? "bg-link text-white"
                  : "bg-surface text-link hover:bg-primary-100",
              )}
            >
              {year}
              <span className="sr-only"> COA financial report</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
