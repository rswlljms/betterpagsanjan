import { LAST_CHECKED } from "@/data/sources";
import type { CivicLocation, CivicLocationCategory } from "@/types/civic";

/**
 * Civic locations (AGENTS.md §17).
 *
 * Verified records come from an authoritative source. Candidate leads
 * (e.g. Google Maps pins supplied by contributors) may be listed with
 * status "pending", approximate coordinates, and an explicit caution —
 * never as verified facts. A record without confirmed coordinates is
 * shown as an address listing with a link to the source, not as a map
 * pin; pending pins carry a "Verification pending" badge and must be
 * confirmed on site or against an LGU / PNP / BFP / DOH source.
 *
 * Appropriation records (e.g. GAA project names with survey chainage like
 * "Sta. 0+000") never supply coordinates: chainage is a position along a
 * route, not latitude/longitude, so those locations stay pending until
 * confirmed on site or against an LGU source.
 *
 * Private clinics and laboratories are not civic-map pins — listing them
 * risks implying endorsement. Public health coverage lives in the
 * services directory (Rural Health Unit) instead.
 */
export const civicLocations: CivicLocation[] = [
  {
    id: "municipal-hall",
    slug: "municipal-hall",
    name: "Pagsanjan Municipal Hall",
    category: "government",
    description:
      "Seat of the municipal government. Houses the Office of the Municipal Mayor and municipal offices. The DTI CMCI profile lists the address on J. Rizal St.; a contributor map pin places the hall on General Taino Street — the street naming is unverified, so both are shown.",
    address:
      "2F Municipal Hall, J. Rizal St., Brgy. Poblacion I, Pagsanjan, Laguna 4008",
    latitude: 14.2724675,
    longitude: 121.4557503,
    verification: {
      status: "verified",
      sourceId: "dti-cmci",
      sourceUrl: "https://cmci.dti.gov.ph/lgu-profile.php?lgu=Pagsanjan",
      verifiedAt: "2026-09-03",
      note: "Address as listed on the DTI CMCI LGU profile (LGU-supplied data). Coordinates transcribed from a contributor map pin for Pagsanjan Municipal Hall, General Taino Street (https://maps.app.goo.gl/xJqERHMhmjjqGjTr7) — approximate, and the street name conflicts with the CMCI listing, so confirm on site.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "san-isidro-barangay-hall",
    slug: "san-isidro-barangay-hall",
    name: "Brgy. San Isidro Multi-Purpose Building (Barangay Hall & Center)",
    category: "barangay",
    description:
      "Barangay hall and center in San Isidro, funded at ₱6,000,000 under the FY2026 GAA (DPWH). Record reflects the appropriation — construction status and exact location unverified.",
    address: "Barangay San Isidro, Pagsanjan, Laguna",
    latitude: 14.282353,
    longitude: 121.45749,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://budget.bettergov.ph/gaa/2026",
      note: "Candidate lead: funding and project name as published in the FY2026 GAA via the BetterGov.PH Budget Data API (DBM data) — but GAA chainage is not coordinates. Pin coordinates are approximate and not yet confirmed against an LGU source; construction status unverified.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "sampaloc-barangay-hall",
    slug: "sampaloc-barangay-hall",
    name: "Brgy. Sampaloc Multi-Purpose Building (Barangay Hall)",
    category: "barangay",
    description:
      "Barangay hall in Sampaloc, funded at ₱5,000,000 under the FY2026 GAA (DPWH). Record reflects the appropriation — construction status and exact location unverified.",
    address: "Barangay Sampaloc, Pagsanjan, Laguna",
    latitude: 14.268216,
    longitude: 121.442423,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://budget.bettergov.ph/gaa/2026",
      note: "Candidate lead: funding and project name as published in the FY2026 GAA via the BetterGov.PH Budget Data API (DBM data) — but GAA chainage is not coordinates. Pin coordinates are approximate and not yet confirmed against an LGU source; construction status unverified.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "binan-covered-court",
    slug: "binan-covered-court",
    name: "Brgy. Biñan Multi-Purpose Covered Court",
    category: "community",
    description:
      "Covered court in Biñan, completion funded at ₱2,000,000 under the FY2026 GAA (DPWH). Record reflects the appropriation — construction status and exact location unverified.",
    address: "Barangay Biñan, Pagsanjan, Laguna",
    latitude: 14.260639,
    longitude: 121.431241,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://budget.bettergov.ph/gaa/2026",
      note: "Candidate lead: funding and project name as published in the FY2026 GAA via the BetterGov.PH Budget Data API (DBM data) — but GAA chainage is not coordinates. Pin coordinates are approximate and not yet confirmed against an LGU source; construction status unverified.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "pagsanjan-police-station",
    slug: "pagsanjan-police-station",
    name: "Pagsanjan Municipal Police Station",
    category: "emergency",
    description:
      "Philippine National Police station serving Pagsanjan. Site in Barangay San Isidro confirmed by municipal ordinance and donation resolution. For life-threatening emergencies call 911 first — local numbers can change.",
    address:
      "Lot 898-C, Provincial Road to Lumban, Barangay San Isidro, Pagsanjan, Laguna",
    latitude: 14.2825492,
    longitude: 121.4575131,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/uploads/documents/649a42e6f2bc6MUNICIPAL%20ORDINANCE%20NO.%2008-2023.pdf",
      verifiedAt: "2026-12-14",
      note: "Site in Barangay San Isidro (Lot 898-C, Tax Declaration No. AC-19016-00254, bounded on the east by the Provincial Road to Lumban) confirmed by Municipal Ordinance No. 08-2023 (June 20, 2023) and Sangguniang Bayan Resolution No. 060-2024 (July 8, 2024). Map pin coordinates are transcribed from a contributor Google Maps pin (https://maps.app.goo.gl/gjPeneDDX8hvi7ieA) and fall within Barangay San Isidro — approximate, so confirm on site. Station hours and direct local phone numbers remain unverified; call 911 first.",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "pagsanjan-fire-station",
    slug: "pagsanjan-fire-station",
    name: "Pagsanjan Fire Station",
    category: "emergency",
    description:
      "Bureau of Fire Protection station serving Pagsanjan. Site in Barangay San Isidro confirmed by municipal resolution. Verified mobile hotlines (0998-983-1307, 0932-146-7933) are listed on the Emergency page; call 911 first.",
    address: "Lot 898-B, Barangay San Isidro, Pagsanjan, Laguna",
    latitude: 14.2826748,
    longitude: 121.4574761,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/uploads/documents/650be4770ebcdRESOLUTION%20NO.%2084-2023.pdf",
      verifiedAt: "2026-12-14",
      note: "Site in Barangay San Isidro (Lot 898-B, Tax Declaration No. AC-19016-00254) confirmed by Sangguniang Bayan Resolution No. 84-2023 (September 12, 2023) and earlier usufruct Resolution No. 53-2019 (July 17, 2019). Map pin coordinates are transcribed from a contributor Google Maps pin (https://maps.app.goo.gl/jqUqrUfhstuM1iUx7) and fall within Barangay San Isidro — approximate, so confirm on site. Station office hours remain unverified.",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "menro-office",
    slug: "menro-office",
    name: "Municipal Environment and Natural Resources Office (MENRO)",
    category: "government",
    description:
      "Handles environmental clearances, tree-cutting No Objection Certificates, solid waste management compliance assistance, and environmental complaints. Office hours published in the 2026 Citizen's Charter: 8:00 AM–5:00 PM.",
    address: "National Highway, Barangay San Isidro, Pagsanjan, Laguna",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/charter_documents/1791773600_6acc4ba076ef8.pdf#page=278",
      verifiedAt: "2026-12-14",
      note: "Address, office hours (8:00am - 5:00pm), phone (0918-267-2649), and email verified from the 2026 Citizen's Charter, MENRO Contact Information, printed p. 277 (PDF p. 278). Map pin coordinates have not yet been verified.",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "pagsanjan-rural-health-unit",
    slug: "pagsanjan-rural-health-unit",
    name: "Pagsanjan Rural Health Unit",
    category: "health",
    description:
      "Public primary-care facility. Services, hours, and contact details not yet verified — confirm with the municipal health office before visiting.",
    latitude: 14.264544,
    longitude: 121.4402655,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://maps.app.goo.gl/KypvEHGVC4K1Y3iY9",
      note: "Candidate lead: coordinates transcribed from a Google Maps place pin, approximate and not yet confirmed against a DOH or LGU source.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "pagsanjan-municipal-health-center",
    slug: "pagsanjan-municipal-health-center",
    name: "Pagsanjan Municipal Health Center",
    category: "health",
    description:
      "Public health facility listed separately from the Rural Health Unit as pinned. Services, hours, and whether this is a distinct unit not yet verified.",
    latitude: 14.2722738,
    longitude: 121.4557672,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://maps.app.goo.gl/daS4SSqPSjwsUAB79",
      note: "Candidate lead: coordinates transcribed from a Google Maps place pin, approximate and not yet confirmed against a DOH or LGU source.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "magdapio-barangay-health-station",
    slug: "magdapio-barangay-health-station",
    name: "Magdapio Barangay Health Station",
    category: "health",
    description:
      "Barangay-level health station in Magdapio. Services and hours not yet verified.",
    latitude: 14.2721467,
    longitude: 121.4600433,
    verification: {
      status: "pending",
      sourceId: "google-maps-pin",
      sourceUrl: "https://maps.app.goo.gl/LrJtpEc4DDNFXhQJA",
      note: "Candidate lead: coordinates transcribed from a Google Maps place pin, approximate and not yet confirmed against a DOH or LGU source.",
    },
    lastChecked: LAST_CHECKED,
  },
];

export const locationCategoryLabels: Record<CivicLocationCategory, string> = {
  government: "Government",
  emergency: "Emergency",
  health: "Health",
  education: "Education",
  barangay: "Barangay",
  transport: "Transport",
  tourism: "Tourism",
  evacuation: "Evacuation",
  community: "Community",
  "public-facility": "Public facility",
};

export function getLocationBySlug(slug: string): CivicLocation | undefined {
  return civicLocations.find((location) => location.slug === slug);
}

export type MappableCivicLocation = CivicLocation & {
  latitude: number;
  longitude: number;
};

export function isMappableLocation(
  location: CivicLocation,
): location is MappableCivicLocation {
  return (
    typeof location.latitude === "number" &&
    typeof location.longitude === "number"
  );
}

export function getMappableLocations(): MappableCivicLocation[] {
  return civicLocations.filter(isMappableLocation);
}

function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function findCivicLocations(
  locations: CivicLocation[],
  query: string,
  category: string,
  status: string,
) {
  const words = fold(query).trim().split(/\s+/).filter(Boolean);
  const byQuery = words.length
    ? locations.filter((location) => {
        const haystack = fold(
          [
            location.name,
            location.slug,
            location.address ?? "",
            location.description ?? "",
            locationCategoryLabels[location.category],
            location.category,
          ].join(" "),
        );
        return words.every((word) => haystack.includes(word));
      })
    : locations;

  const results = byQuery.filter((location) => {
    if (category && location.category !== category) return false;
    if (status && location.verification.status !== status) return false;
    return true;
  });

  return {
    results,
    hiddenByFilter: results.length === 0 && byQuery.length > 0,
  };
}
