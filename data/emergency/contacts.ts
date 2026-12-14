import { LAST_CHECKED } from "@/data/sources";
import type { Verification } from "@/types/civic";

export interface EmergencyContact {
  id: string;
  name: string;
  description: string;
  numbers: { label?: string; value: string }[];
  verification: Verification;
  /** Extra caution shown with the numbers, e.g. when transcribed. */
  caution?: string;
  /**
   * Older numbers from a previous source that conflict with the current
   * listing. Kept visible (AGENTS.md §48) in a collapsed
   * "previously posted" line — never presented as current.
   */
  previouslyPosted?: string[];
  /** Display label, e.g. "September 2026". Defaults to LAST_CHECKED. */
  lastChecked?: string;
}

/**
 * National emergency hotline. Verified from the DILG announcement of the
 * nationwide Unified 911 launch. This is always the primary instruction.
 */
export const nationalHotline = {
  number: "911",
  name: "National emergency hotline",
  description:
    "The nationwide emergency number of the Philippines. Call 911 for police, fire, or medical emergencies.",
  sourceId: "dilg-911",
  sourceUrl:
    "https://dilg.gov.ph/news/One-Number-for-All-Emergencies-Unified-911-to-Launch-Nationwide/NC-2025-1177",
  lastChecked: LAST_CHECKED,
} as const;

/**
 * Local emergency contacts. Numbers are reproduced exactly as posted by
 * their cited source. Local numbers can change — for life-threatening
 * emergencies, 911 always comes first.
 *
 * Currency note (September 2026): the site-wide directory on the municipal
 * legislative portal publishes MDRRMO and BFP mobile numbers that differ
 * from numbers previously transcribed from the MDRRMO's Facebook page. The
 * portal directory is treated as current; the older numbers are kept below
 * as previously posted so the conflict stays visible (AGENTS.md §48).
 */
export const emergencyContacts: EmergencyContact[] = [
  {
    id: "mdrrmo-opcen",
    name: "MDRRMO — Emergency Operations Center",
    description:
      "Municipal Disaster Risk Reduction and Management Office. Coordinates rescue, relief, and early warning during disasters.",
    numbers: [
      { label: "Mobile", value: "0918-208-9305" },
      { label: "Mobile", value: "0995-964-8402" },
    ],
    previouslyPosted: ["0997-823-9254", "0963-986-6435", "321-2448"],
    lastChecked: "December 14, 2026",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl: "https://www.pagsanjanlaguna.com",
      verifiedAt: "2026-12-14",
      note: "Site-wide emergency directory on the municipal official portal (re-checked December 14, 2026). 0918-208-9305 is also published in the 2026 Citizen's Charter (printed p. 366, PDF p. 367) with email pagsanjanmdrrmo3@gmail.com. Older Facebook-posted numbers are kept below as previously posted so the conflict stays visible.",
    },
  },
  {
    id: "pnp-pagsanjan",
    name: "Pagsanjan Police Station (PNP)",
    description: "Philippine National Police station serving Pagsanjan.",
    numbers: [{ value: "821-0422" }, { value: "501-4054" }],
    lastChecked: "December 14, 2026",
    verification: {
      status: "pending",
      sourceId: "pagsanjan-mdrrmo-fb",
      note: "Numbers were transcribed from the MDRRMO's official Facebook page through search indexing. Re-checked December 14, 2026: the municipal portal's emergency directory still does not list PNP numbers, and official PNP regional pages could not be verified directly — call 911 first.",
    },
    caution:
      "Call 911 first in emergencies. These local numbers are transcribed from the MDRRMO's official Facebook page and may have changed — verify before relying on them.",
  },
  {
    id: "bfp-pagsanjan",
    name: "Bureau of Fire Protection — Pagsanjan",
    description: "Fire station serving Pagsanjan.",
    numbers: [
      { label: "Mobile", value: "0998-983-1307" },
      { label: "Mobile", value: "0932-146-7933" },
    ],
    previouslyPosted: ["501-4520"],
    lastChecked: "December 14, 2026",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl: "https://www.pagsanjanlaguna.com",
      verifiedAt: "2026-12-14",
      note: "Site-wide emergency directory on the municipal official portal (re-checked December 14, 2026). A previously transcribed Facebook-posted number is kept below as previously posted so the conflict stays visible.",
    },
  },
  {
    id: "municipal-hall",
    name: "Pagsanjan Municipal Hall",
    description:
      "Municipal government trunkline. Office hours and department extensions have not yet been verified.",
    numbers: [{ value: "(049) 808-4057" }],
    lastChecked: "December 14, 2026",
    verification: {
      status: "verified",
      sourceId: "dti-cmci",
      sourceUrl: "https://cmci.dti.gov.ph/lgu-profile.php?lgu=Pagsanjan",
      verifiedAt: "2026-12-14",
      note: "As listed on the DTI CMCI LGU profile (LGU-supplied data; re-checked December 14, 2026).",
    },
  },
];

export const verifiedEmergencyContacts = emergencyContacts.filter(
  (contact) => contact.verification.status === "verified",
);
