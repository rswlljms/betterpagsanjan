import type { Metadata } from "next";
import { ArrowRight, FileText, MapPinHouse } from "lucide-react";
import { BarangayDirectory } from "@/components/civic/barangay-directory";
import { BarangaySources } from "@/components/civic/barangay-sources";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { barangays } from "@/data/barangays/barangays";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";
import { getPagsanjanMapGeometry } from "@/lib/pagsanjan-map";

export const metadata: Metadata = {
  ...canonical("/barangays"),
  title: "Barangays",
  description:
    "Find the 16 barangays of Pagsanjan, Laguna by name or PSGC code. View their locations, urban or rural classifications and 2024 census populations.",
};

export default function BarangaysPage() {
  const censusProclamation = getSource("psa")!.url!;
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
              <a
                href={censusProclamation}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link hover:underline"
              >
                2024 census
              </a>{" "}
              counted {population.toLocaleString("en-PH")} residents across
              Pagsanjan’s {barangays.length} barangays.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink
              href="/barangays/zonal-values"
              prefetch={false}
              variant="secondary"
              size="sm"
              className="w-fit border-link text-link hover:bg-primary-50"
            >
              <MapPinHouse aria-hidden className="size-4" />
              BIR Zonal Values
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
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
          </div>
        </Container>
      </header>
      <Container className="pt-6 pb-12">
        <BarangayDirectory boundaries={getPagsanjanMapGeometry().barangays} />
        <BarangaySources />
      </Container>
    </div>
  );
}
