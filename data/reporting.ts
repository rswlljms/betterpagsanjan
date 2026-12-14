import { LAST_CHECKED } from "@/data/sources";
import type { ReportingCategory } from "@/types/civic";

const CHARTER_PDF =
  "https://www.pagsanjanlaguna.com/charter_documents/1791773600_6acc4ba076ef8.pdf";

/**
 * Community issue reporting guide (AGENTS.md §26).
 *
 * This is an INFORMATIONAL guide only. BetterPagsanjan does not receive,
 * forward, or track reports — nothing read here is sent to the LGU. Each
 * card points the reader to the official channel where an actual report
 * is filed.
 *
 * Where the 2026 Pagsanjan Citizen's Charter confirms a responsible office
 * and its contact/complaint channels (such as MENRO for solid waste and
 * environment, GSO for streetlights, Municipal Engineering for municipal
 * infrastructure, and MDRRMO for disaster/flood response), that routing is
 * cited with exact page numbers. Categories without a verified municipal
 * routing stay `pending` with a note to confirm with the Municipal Hall or
 * barangay hall.
 */

function pendingGuide(
  entry: Omit<ReportingCategory, "verification" | "lastChecked"> & {
    sourceId?: string;
    note?: string;
  },
): ReportingCategory {
  const { sourceId = "ra-7160", note, ...rest } = entry;
  return {
    ...rest,
    verification: {
      status: "pending",
      sourceId,
      note:
        note ??
        "General guidance based on the standard functions of municipal offices. The responsible Pagsanjan office and its reporting procedure have not yet been verified — confirm with the Municipal Hall or your barangay hall.",
    },
    lastChecked: LAST_CHECKED,
  };
}

const LOCATION_PREP = [
  "Exact location — street, landmark, and barangay",
  "Date and time you observed the issue",
  "A photo from a safe distance, if it is safe to take one",
];

export const reportingCategories: ReportingCategory[] = [
  {
    id: "road-damage",
    title: "Road damage",
    description:
      "Potholes, cracked pavement, damaged road shoulders, or debris that makes a public road unsafe.",
    examples: ["Potholes", "Caved-in road section", "Debris blocking a road"],
    officeId: "municipal-engineering",
    officeNote:
      "The 2026 Citizen's Charter places municipal road maintenance and infrastructure inspections under the Municipal Engineering Office. National highways are maintained by DPWH; you can also coordinate with your barangay hall.",
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=280`,
      verifiedAt: "2026-12-14",
      note: "Municipal Engineering Office mandate for road and bridge maintenance and public-infrastructure inspections verified from the 2026 Citizen's Charter, printed pp. 278–286 (PDF pp. 279–287), with office mobile and email on printed p. 335 (PDF p. 336). National roads fall under DPWH rather than the LGU.",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "flooding",
    title: "Flooding",
    description:
      "Flooded streets, overflowing waterways, or rising water that threatens homes during heavy rain.",
    examples: [
      "Flooded street",
      "Overflowing creek or drainage",
      "Water entering homes",
    ],
    officeId: "mdrrmo",
    officeNote:
      "Call 911 first in a life-threatening emergency. MDRRMO emergency hotlines are 0918-208-9305 and 0995-964-8402 (re-checked December 14, 2026).",
    urgent: true,
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=367`,
      verifiedAt: "2026-12-14",
      note: "MDRRMO disaster-response mandate, mobile hotline (0918-208-9305), and email verified from the 2026 Citizen's Charter, printed pp. 361–366 (PDF pp. 362–367); secondary hotline (0995-964-8402) confirmed on the official municipal portal emergency directory.",
    },
    lastChecked: "December 14, 2026",
  },
  pendingGuide({
    id: "drainage",
    title: "Drainage",
    description:
      "Clogged, broken, or overflowing canals and drains that cause standing water even without heavy rain.",
    examples: [
      "Clogged canal",
      "Broken drain cover",
      "Standing water from a blocked drain",
    ],
    officeId: "municipal-engineering",
    officeNote:
      "Start with the Municipal Hall, Municipal Engineering Office, or your barangay hall — they will confirm which office handles the drain or canal.",
    whatToPrepare: LOCATION_PREP,
  }),
  {
    id: "garbage",
    title: "Garbage",
    description:
      "Uncollected waste, illegal dumping, or overflowing bins in public areas.",
    examples: [
      "Uncollected garbage",
      "Illegal dumping",
      "Overflowing public bin",
    ],
    officeId: "menro",
    officeNote:
      "MENRO handles solid waste management compliance and environmental complaints (National Highway, Barangay San Isidro; 8:00 AM–5:00 PM). You may also report through your barangay hall or the Municipal Hall Public Assistance & Complaints Desk.",
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=278`,
      verifiedAt: "2026-12-14",
      note: "MENRO solid waste management mandate, contact details, office address, and Feedback and Complaints Mechanism (24-hour acknowledgment; 5-working-day investigation/resolution target) verified from the 2026 Citizen's Charter, printed pp. 270–277 (PDF pp. 271–278).",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "streetlights",
    title: "Streetlights",
    description:
      "Broken, flickering, or dark streetlights that make a public road or pathway unsafe at night.",
    examples: [
      "Broken streetlight",
      "Flickering streetlight",
      "Dark stretch of public road",
    ],
    officeId: "gso",
    officeNote:
      "The 2026 Citizen's Charter lists GSO's contact block as “General Services Office/GSO Streetlights” (gsopagsanjanlgu@gmail.com). Confirm streetlight repair routing with GSO, the Municipal Hall, or your barangay hall.",
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=93`,
      verifiedAt: "2026-12-14",
      note: "General Services Office facility-maintenance mandate and “General Services Office/GSO Streetlights” contact email verified from the 2026 Citizen's Charter, printed pp. 86–92 (PDF pp. 87–93). A step-by-step streetlight repair timeline is not published in the charter.",
    },
    lastChecked: "December 14, 2026",
  },
  {
    id: "public-facilities",
    title: "Public facilities",
    description:
      "Damage to public buildings, parks, markets, terminals, or other facilities maintained by the municipality.",
    examples: [
      "Damaged public building",
      "Broken park fixture",
      "Damaged public market stall area",
    ],
    officeId: "municipal-engineering",
    officeNote:
      "Municipal Engineering handles public-infrastructure inspections and repair evaluations; GSO maintains municipal facilities and equipment. Start with Municipal Engineering, Municipal Hall, or your barangay hall.",
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=286`,
      verifiedAt: "2026-12-14",
      note: "Municipal Engineering Office mandate for public-infrastructure inspection and repair/rehabilitation evaluation verified from the 2026 Citizen's Charter, printed pp. 278–286 (PDF pp. 279–287), with contact details on printed p. 335 (PDF p. 336). GSO maintenance mandate verified on printed p. 87 (PDF p. 88).",
    },
    lastChecked: "December 14, 2026",
  },
  pendingGuide({
    id: "traffic",
    title: "Traffic",
    description:
      "Traffic safety concerns on public roads — missing signs, unsafe intersections, or obstructions on sidewalks.",
    examples: [
      "Missing or damaged road sign",
      "Unsafe intersection",
      "Sidewalk blocked by an obstruction",
    ],
    officeNote:
      "Responsible office contact details in Pagsanjan: information not yet available (earlier ordinances reference the Pagsanjan Traffic Enforcers Group, without a published 2026 Citizen's Charter contact block). Start with the Municipal Hall or your barangay hall.",
    whatToPrepare: LOCATION_PREP,
  }),
  {
    id: "environment",
    title: "Environment",
    description:
      "Concerns affecting rivers, creeks, trees, or public green areas — including pollution and illegal cutting.",
    examples: [
      "Waste dumped in a river or creek",
      "Suspected illegal tree cutting",
      "Smoke or chemical smell in a public area",
    ],
    officeId: "menro",
    officeNote:
      "MENRO handles environmental compliance, tree-cutting No Objection Certificates, and environmental complaints (National Highway, Barangay San Isidro; 8:00 AM–5:00 PM). You may also report via the Municipal Hall Public Assistance & Complaints Desk or your barangay hall.",
    whatToPrepare: LOCATION_PREP,
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=278`,
      verifiedAt: "2026-12-14",
      note: "MENRO environmental protection mandate, tree-cutting clearance services, contact details, and Feedback and Complaints Mechanism verified from the 2026 Citizen's Charter, printed pp. 270–277 (PDF pp. 271–278).",
    },
    lastChecked: "December 14, 2026",
  },
  pendingGuide({
    id: "other-concerns",
    title: "Other local concerns",
    description:
      "Any other community concern that does not fit the categories above — describe it and let the receiving office route it.",
    examples: [
      "Stray-animal concern in a public area",
      "Noise or nuisance concern",
      "Concern about a public program",
    ],
    officeNote:
      "Start with the Municipal Hall or your barangay hall — describe the concern and ask which office handles it.",
    whatToPrepare: [
      "A one-sentence description of the concern",
      ...LOCATION_PREP,
    ],
  }),
];

export function getReportingCategory(
  id: string,
): ReportingCategory | undefined {
  return reportingCategories.find((category) => category.id === id);
}
