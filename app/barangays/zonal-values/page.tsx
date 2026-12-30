import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/civic/breadcrumbs";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ZonalValuesLookup } from "@/components/civic/zonal-values-lookup";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import { getSource } from "@/data/sources";
import { birZonalDataset } from "@/data/zonal-values/pagsanjan";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/barangays/zonal-values"),
  title: "BIR Zonal Values",
  description:
    "Look up BIR Department Order No. 018-2020 zonal values (per square meter) across Pagsanjan's 16 barangays, with source citations and Poblacion coverage notes.",
};

export default function ZonalValuesPage() {
  const birSource = getSource("bir-zonal-values")!;
  const betterGovSource = getSource("bettergov-bir-zonal")!;

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-6 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Barangays", href: "/barangays" },
              { label: "BIR Zonal Values" },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div>
              <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
                BIR Zonal Values of Pagsanjan
              </h1>
              <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-graphite sm:text-base">
                Look up Bureau of Internal Revenue land valuations (₱/m²) from{" "}
                {birZonalDataset.departmentOrder} ({birZonalDataset.rdo}) by
                barangay, street, or classification. Used for national property
                transfer taxes — separate from municipal{" "}
                <Link
                  href="/services/real-property-tax"
                  className="font-medium text-link underline hover:decoration-2"
                >
                  real property tax assessments
                </Link>
                .
              </p>
            </div>
            <div className="text-sm lg:text-right">
              <a
                href={birSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                BIR zonal values portal
                <ExternalLink className="size-4" aria-hidden />
              </a>
              <p className="text-muted">
                Last checked {birZonalDataset.lastChecked}
              </p>
            </div>
          </div>
        </Container>
      </header>

      <Container className="pt-6 pb-12 sm:pt-8 sm:pb-14">
        <Suspense
          fallback={
            <DirectoryFallback
              links={[
                {
                  href: "/api/v1/zonal-values",
                  label: "All zonal values (JSON)",
                },
                {
                  href: birZonalDataset.sourceAttachmentUrl,
                  label: "BIR schedule (ZIP)",
                },
              ]}
            />
          }
        >
          <ZonalValuesLookup />
        </Suspense>

        <CivicNotice
          className="mt-8"
          title="About BIR zonal values and Pagsanjan coverage"
          links={[
            {
              label: "Download zonal values dataset (JSON)",
              href: "/api/v1/zonal-values",
              download: "pagsanjan-bir-zonal-values.json",
            },
            {
              label: "BIR RDO No. 55 DO 018-2020 ZIP",
              href: birZonalDataset.sourceAttachmentUrl,
              external: true,
            },
            {
              label: "BetterGov.PH dataset",
              href: betterGovSource.url!,
              external: true,
            },
            {
              label: "Real Property Tax guide",
              href: "/services/real-property-tax",
            },
          ]}
        >
          <p>
            BIR zonal values set the minimum fair market value per square meter
            used by the Bureau of Internal Revenue for national property
            transfer taxes (such as Capital Gains Tax, Estate Tax, and Donor’s
            Tax). Municipal real property tax (amilyar) uses separate schedules
            from the Municipal Assessor’s Office.
          </p>
          <p>
            BetterPagsanjan reproduces the {birZonalDataset.entries.length}{" "}
            in-force Pagsanjan rows from{" "}
            <strong className="font-semibold text-ink">
              {birZonalDataset.departmentOrder}
            </strong>{" "}
            without estimating missing classifications or splitting{" "}
            <strong className="font-semibold text-ink">POBLACION</strong>{" "}
            between Barangay I and Barangay II. Always check BIR RDO No. 55 for
            subsequent Department Orders before filing.
          </p>
        </CivicNotice>
      </Container>
    </div>
  );
}
