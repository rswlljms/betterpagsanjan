import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, PhoneCall, TriangleAlert } from "lucide-react";
import { CivicMapExplorer } from "@/components/civic/civic-map-explorer";
import { CivicNotice } from "@/components/civic/civic-notice";
import {
  CorrectionBanner,
  CorrectionLink,
} from "@/components/civic/correction-banner";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { nationalHotline } from "@/data/emergency/contacts";
import {
  civicLocations,
  getMappableLocations,
  locationCategoryLabels,
} from "@/data/locations/locations";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";
import type { CivicLocationCategory } from "@/types/civic";

export const metadata: Metadata = {
  ...canonical("/map"),
  title: "Civic map",
  description:
    "Interactive civic map of Pagsanjan — 16 barangays, verified municipal offices, emergency stations, health facilities, and source citations.",
};

const categoryEntries = Object.entries(locationCategoryLabels) as [
  CivicLocationCategory,
  string,
][];

export default function MapPage() {
  const mappable = getMappableLocations();
  const verifiedTotal = civicLocations.filter(
    (location) => location.verification.status === "verified",
  ).length;
  const countsByCategory = new Map<CivicLocationCategory, number>();
  for (const location of civicLocations) {
    countsByCategory.set(
      location.category,
      (countsByCategory.get(location.category) ?? 0) + 1,
    );
  }
  const osmSource = getSource("openstreetmap");
  const legislativePortal = getSource("pagsanjan-legislative-portal");

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Civic map of Pagsanjan
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Select a barangay to open its directory page, or inspect any
              public facility below. Every entry carries its verification status
              and source.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/barangays"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Barangay directory
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/government"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Government directory
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              {civicLocations.length} locations · {mappable.length} pinned ·{" "}
              {verifiedTotal} verified facilities · All pins approximate
            </p>
          </div>
        </Container>
      </header>

      <Container className="pt-5 pb-10 sm:pt-8 sm:pb-12">
        <CivicMapExplorer />
      </Container>

      <section
        aria-labelledby="coverage-heading"
        className="border-t border-line bg-surface py-10 sm:py-12"
      >
        <Container className="space-y-8">
          <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="max-w-[68ch]">
                <h2
                  id="evacuation-heading"
                  className="flex items-center gap-2 text-lg tracking-tight text-ink sm:text-xl"
                >
                  <TriangleAlert
                    className="size-5 shrink-0 text-amber-800"
                    aria-hidden
                  />
                  Evacuation centers
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-graphite">
                  No evacuation centers are listed yet — none could be verified
                  against an LGU, MDRRMO, or DepEd source. Do not rely on
                  unverified lists during a disaster: follow official MDRRMO
                  advisories, and in a life-threatening emergency call{" "}
                  {nationalHotline.number} first.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <a
                  href={`tel:${nationalHotline.number}`}
                  className={buttonStyles({ variant: "danger", size: "sm" })}
                >
                  <PhoneCall className="size-4 shrink-0" aria-hidden />
                  Call {nationalHotline.number}
                </a>
                <CorrectionLink
                  subject="Evacuation centers"
                  path="/map#evacuation-heading"
                  kind="verification"
                  label="Suggest official list"
                  variant="amber"
                />
                <Link
                  href="/emergency"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                >
                  Emergency hotlines
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              </div>
            </div>
          </div>

          <div>
            <div className="max-w-[68ch]">
              <h2
                id="coverage-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Category coverage
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Facility categories currently indexed on the civic map and
                categories still awaiting verified records.
              </p>
            </div>

            <ul className="mt-4 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-2 sm:divide-y-0">
              {categoryEntries.map(([category, label], index) => {
                const count = countsByCategory.get(category) ?? 0;
                const isRightColumn = index % 2 === 1;
                const needsTopBorderSm = index >= 2;
                return (
                  <li
                    key={category}
                    className={[
                      "flex items-center justify-between gap-3 px-4 py-3 sm:px-5",
                      isRightColumn ? "sm:border-l sm:border-line" : "",
                      needsTopBorderSm ? "sm:border-t sm:border-line" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {count > 0 ? (
                      <Link
                        href={`/map?category=${category}#locations`}
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 items-center text-sm font-medium text-graphite">
                        {label}
                      </span>
                    )}
                    {count > 0 ? (
                      <Badge variant="primary" className="tabular-nums">
                        {count} {count === 1 ? "location" : "locations"}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">
                        <Clock className="size-3.5" aria-hidden />
                        Not yet listed
                      </Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </section>

      <section
        aria-label="Map sources and independence"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="About this map and sources"
            links={[
              { label: "Emergency hotlines", href: "/emergency" },
              { label: "Government directory", href: "/government" },
              { label: "Barangay directory", href: "/barangays" },
              { label: "Full source registry", href: "/sources" },
              ...(legislativePortal?.url
                ? [
                    {
                      label: "Official LGU legislative portal",
                      href: legislativePortal.url,
                      external: true,
                    },
                  ]
                : []),
              ...(osmSource?.url
                ? [
                    {
                      label: "OpenStreetMap (ODbL)",
                      href: osmSource.url,
                      external: true,
                    },
                  ]
                : []),
            ]}
          >
            <p>
              Police Station and Fire Station lots in Barangay San Isidro are
              confirmed by Municipal Ordinance No. 08-2023 and Sangguniang Bayan
              Resolutions No. 84-2023 and 060-2024; MENRO&rsquo;s address comes
              from the 2026 Citizen&rsquo;s Charter (printed p. 277). Municipal
              Hall&rsquo;s address comes from the DTI CMCI LGU profile
              (September 2026). Coordinates on pinned facilities remain
              approximate map pins — confirm on site. Amber markers are
              unverified candidate leads.
            </p>
            <p>
              The 16 barangay polygons are OpenStreetMap{" "}
              <code className="font-mono text-xs">admin_level</code> 10 boundary
              relations (ODbL), vendored as static data. Relations named Uno and
              Dos are shown as Barangay I and II (Poblacion) by name inference —
              confirm with the LGU before formal citation. Last checked December
              14, 2026.
            </p>
          </CivicNotice>
        </Container>
      </section>
      <CorrectionBanner subject="Civic map" path="/map" />
    </div>
  );
}
