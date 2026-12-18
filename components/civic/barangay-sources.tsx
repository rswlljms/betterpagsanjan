import { CivicNotice } from "@/components/civic/civic-notice";
import { getSource, LAST_CHECKED } from "@/data/sources";
import type { Verification } from "@/types/civic";

export function BarangaySources({
  verification,
}: {
  verification?: Verification;
}) {
  return (
    <CivicNotice
      className="mt-8"
      title={verification ? "Sources and notes" : "About the directory"}
      links={[
        {
          label: "PSA barangay listing",
          href: verification?.sourceUrl ?? getSource("psa-psgc")!.url!,
          external: true,
        },
        {
          label: "PSGC codes via BetterGov",
          href: getSource("bettergov-psgc-api")!.url!,
          external: true,
        },
        ...(verification
          ? []
          : [
              {
                label: "Compare populations",
                href: "/statistics?section=barangays",
              },
            ]),
      ]}
    >
      <p>
        Names, urban and rural classifications, and 2024 census counts come from
        the Philippine Statistics Authority. Philippine Standard Geographic Code
        (PSGC) numbers use the second quarter 2024 listing. Last checked in{" "}
        {LAST_CHECKED}.
      </p>
      <p>
        OpenStreetMap labels the two town center areas Uno and Dos. We matched
        them to Barangay I and II (Poblacion) by name. These matches still need
        municipal verification.
      </p>
      {verification?.note && (
        <details>
          <summary className="min-h-11 py-2.5 font-semibold text-link hover:underline">
            How we checked this record
          </summary>
          <p>{verification.note}</p>
        </details>
      )}
    </CivicNotice>
  );
}
