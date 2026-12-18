import type { Metadata } from "next";
import { ArrowRight, FileText } from "lucide-react";
import { BarangayDirectory } from "@/components/civic/barangay-directory";
import { getPagsanjanMapGeometry } from "@/components/civic/civic-map-loader";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { barangays } from "@/data/barangays/barangays";
import { getSource, LAST_CHECKED } from "@/data/sources";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/barangays"),
  title: "Barangays",
  description:
    "Find the 16 barangays of Pagsanjan, Laguna by name or PSGC code. View their locations, urban or rural classifications and 2024 census populations.",
};

export default function BarangaysPage() {
  const psaListing = getSource("psa-psgc")!.url!;
  const population = barangays.reduce(
    (sum, barangay) => sum + (barangay.population2024 ?? 0),
    0,
  );

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Barangays of Pagsanjan
            </h1>
            <p className="mt-2 text-sm leading-relaxed sm:text-base">
              The{" "}
              <a href={psaListing} className="text-link">
                2024 census
              </a>{" "}
              counted {population.toLocaleString("en-PH")} residents across
              Pagsanjan’s {barangays.length} barangays.
            </p>
          </div>
          <ButtonLink
            href="/services/barangay-clearance"
            variant="secondary"
            size="sm"
            className="w-fit border-link text-link hover:bg-primary-50"
          >
            <FileText aria-hidden className="size-4" />
            Barangay clearance guide
            <ArrowRight aria-hidden className="size-4" />
          </ButtonLink>
        </Container>
      </header>
      <Container className="pt-6 pb-12">
        <BarangayDirectory boundaries={getPagsanjanMapGeometry().barangays} />
        <CivicNotice
          className="mt-8"
          title="About the directory"
          links={[
            {
              label: "PSA barangay listing",
              href: psaListing,
              external: true,
            },
            {
              label: "PSGC codes via BetterGov",
              href: getSource("bettergov-psgc-api")!.url!,
              external: true,
            },
            {
              label: "Compare populations",
              href: "/statistics?section=barangays",
            },
          ]}
        >
          <p>
            Names, urban and rural classifications, and 2024 census counts come
            from the Philippine Statistics Authority. Philippine Standard
            Geographic Code (PSGC) numbers use the second quarter 2024 listing.
            Last checked in {LAST_CHECKED}.
          </p>
          <p>
            OpenStreetMap labels the two town center areas Uno and Dos. We
            matched them to Barangay I and II (Poblacion) by name. These matches
            still need municipal verification.
          </p>
        </CivicNotice>
      </Container>
    </div>
  );
}
