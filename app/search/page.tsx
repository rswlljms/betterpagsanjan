import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { SiteSearch } from "@/components/civic/site-search";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import { searchIndex } from "@/lib/search";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/search"),
  title: "Search",
  description:
    "Search Pagsanjan services, government offices, barangays, ordinances, public projects, and civic records.",
};

export default function SearchPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Search BetterPagsanjan
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Find Pagsanjan services, municipal offices, barangays, ordinances,
              projects and public records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/services/guide"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Which service do I need?{" "}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/ask"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Ask BetterPagsanjan <ArrowRight className="size-4" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              {searchIndex.length.toLocaleString("en-PH")} indexed records
            </p>
          </div>
        </Container>
      </header>

      <Container className="pt-5 pb-12 sm:pt-8 sm:pb-14">
        <Suspense
          fallback={
            <DirectoryFallback
              links={searchIndex
                .filter(
                  (record) =>
                    record.type === "service" || record.id.startsWith("page-"),
                )
                .map(({ href, title }) => ({ href, label: title }))}
            />
          }
        >
          <SiteSearch records={searchIndex} />
        </Suspense>

        <CivicNotice
          className="mt-10"
          title="About BetterPagsanjan search"
          ariaLabel="About BetterPagsanjan search and verification"
          links={[
            { label: "View source registry", href: "/sources" },
            { label: "Which service do I need?", href: "/services/guide" },
            { label: "Ask BetterPagsanjan", href: "/ask", prefetch: false },
          ]}
        >
          <p>
            Search runs across BetterPagsanjan’s independent civic index in
            English and Tagalog. Records labeled <strong>Verified</strong> were
            checked against an official document or portal on the date shown;
            records marked <strong>Verification pending</strong> should be
            confirmed directly with the responsible office.
          </p>
        </CivicNotice>
      </Container>
    </div>
  );
}
