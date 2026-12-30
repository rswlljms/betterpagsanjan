import { CivicNotice } from "@/components/civic/civic-notice";
import { BARANGAY_PSGC_SOURCE_URL } from "@/data/barangays/barangays";
import { getSource } from "@/data/sources";
import type { Verification } from "@/types/civic";

export function BarangaySources({
  verification,
}: {
  verification?: Verification;
}) {
  const mirror = getSource("bettergov-psgc-api")!;
  const proclamation = getSource("psa")!;
  return (
    <CivicNotice
      className="mt-8"
      title={verification ? "Sources and notes" : "About the directory"}
      links={[
        {
          label: "PSA barangay counts via BetterGov.PH",
          href: verification?.sourceUrl ?? BARANGAY_PSGC_SOURCE_URL,
          external: true,
        },
        {
          label: "2024 Census Proclamation (Official Gazette PDF)",
          href: proclamation.url!,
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
        In {mirror.accessedAt}, we checked all 16 names, PSGC codes, urban and
        rural classifications, and 2024 census counts against BetterGov.PH’s PSA
        PSGC mirror (summing to 45,602; psa.gov.ph blocks direct access). The
        PSA lists Barangay I and Barangay II. We add “Poblacion” to identify the
        town center.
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
