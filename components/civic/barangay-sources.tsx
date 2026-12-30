import { CivicNotice } from "@/components/civic/civic-notice";
import { getSource } from "@/data/sources";
import type { Verification } from "@/types/civic";

export function BarangaySources({
  verification,
}: {
  verification?: Verification;
}) {
  const psa = getSource("psa-psgc")!;
  return (
    <CivicNotice
      className="mt-8"
      title={verification ? "Sources and notes" : "About the directory"}
      links={[
        {
          label: "PSA barangay listing",
          href: verification?.sourceUrl ?? psa.url!,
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
        In {psa.accessedAt}, we checked all 16 names, geographic codes, urban
        and rural classifications, and 2024 census counts against the Philippine
        Statistics Authority (PSA) listing. The PSA lists Barangay I and
        Barangay II. We add “Poblacion” to identify the town center.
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
