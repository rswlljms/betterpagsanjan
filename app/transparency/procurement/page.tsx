import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/civic/breadcrumbs";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ProcurementExplorer } from "@/components/civic/procurement-explorer";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import { procurementSnapshot } from "@/data/procurement";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/transparency/procurement"),
  title: "Procurement explorer",
  description:
    "Search municipal PhilGEPS bid notices and awards in Pagsanjan, Laguna. Compare approved budgets, reported contract amounts and suppliers with links to the sources.",
};

export default function ProcurementPage() {
  const official = getSource("philgeps")!;
  const mirror = getSource("bettergov-philgeps")!;
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-6 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Transparency", href: "/transparency" },
              { label: "Procurement" },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <div>
              <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
                Procurement explorer
              </h1>
              <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
                Search the Municipality of Pagsanjan’s PhilGEPS bids and awards
                by title, reference number or supplier.
              </p>
            </div>
            <div className="text-sm lg:text-right">
              <a
                href={official.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                PhilGEPS open data{" "}
                <ExternalLink className="size-4" aria-hidden />
              </a>
              <p className="text-muted">
                Archive checked {procurementSnapshot.lastChecked}
              </p>
            </div>
          </div>
        </Container>
      </header>
      <Container className="pt-4 pb-10 sm:pt-6 sm:pb-14">
        <Suspense
          fallback={
            <DirectoryFallback
              links={[
                {
                  href: "/api/v1/procurement",
                  label: "All bid and award records (JSON)",
                },
                { href: official.url!, label: "PhilGEPS open data" },
              ]}
            />
          }
        >
          <ProcurementExplorer />
        </Suspense>
        <CivicNotice
          className="mt-8"
          titleId="sources"
          title="About this archive"
          links={[
            {
              label: "Download the archive (JSON)",
              href: "/api/v1/procurement",
              download: "pagsanjan-procurement.json",
            },
            {
              label: "PhilGEPS quarterly files",
              href: official.url!,
              external: true,
            },
            {
              label: "BetterGov.PH dataset",
              href: mirror.url!,
              external: true,
            },
          ]}
        >
          <p>
            This independent archive covers purchases listed under “Municipality
            of Pagsanjan, Laguna”. It excludes other buyers such as barangays
            and schools. Check PhilGEPS for changes and current opportunities.
          </p>
          <p>{procurementSnapshot.sourceNote}</p>
          <p>
            Where a bid reference is missing or zero, the award is listed under
            its own reference. We left out {procurementSnapshot.excludedRows}{" "}
            rows with neither reference. A bid can have multiple awards. Adding
            the two counts would count some purchases twice.
          </p>
          <p>
            The latest files include bids marked “Awarded” without supplier or
            contract details. In the last quarter of 2025 the status column is
            unreliable, so those notices show “Unavailable”.
          </p>
          <p>{procurementSnapshot.amountNote}</p>
        </CivicNotice>
      </Container>
    </div>
  );
}
