export interface PublicOfficial {
  id: string;
  position: string;
  name: string;
  sourceId: string;
  sourceUrl: string;
  verifiedAt: string;
  note?: string;
}

const RES_186_2026_URL =
  "https://www.pagsanjanlaguna.com/uploads/documents/resolution-no-186-2026-1795598890.pdf";

/**
 * Public officials, published only when attributable to an official
 * government source (AGENTS.md §21, §14). Positions without a verified
 * name are never invented.
 *
 * Currency note (December 2026): the DTI CMCI LGU profile still names
 * Cesar V. Areza as mayor, while signed Sangguniang Bayan resolutions
 * through November 23, 2026 (including Resolution No. 186-2026) and the
 * 2026 Citizen's Charter name Municipal Mayor Hon. Januario Ferry G. Garcia.
 * The dated municipal records are treated as current and the CMCI conflict
 * is kept visible (AGENTS.md §48).
 *
 * The Sangguniang Bayan roster below matches the attendance roll of signed
 * Resolution No. 186-2026 (approved November 23, 2026) and the portal's
 * Legislative directory (https://www.pagsanjanlaguna.com/legislative).
 */
export const officials: PublicOfficial[] = [
  {
    id: "mayor",
    position: "Municipal Mayor",
    name: "Januario Ferry G. Garcia",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Signed as Municipal Mayor on Sangguniang Bayan Resolution No. 186-2026 (approved November 23, 2026) and the 2026 Citizen's Charter. The DTI CMCI LGU profile still lists Cesar V. Areza; the dated municipal records are treated as current.",
  },
  {
    id: "vice-mayor",
    position: "Municipal Vice Mayor",
    name: "Rod H. Fernandez",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Presiding Officer on Sangguniang Bayan Resolution No. 186-2026 (approved November 23, 2026), the Legislative roster, and the 2026 Citizen's Charter.",
  },
  {
    id: "sb-john-paul-ejercito",
    position: "Sangguniang Bayan Member",
    name: "John Paul J. Ejercito",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-allan-arroyo",
    position: "Sangguniang Bayan Member",
    name: "Allan Q. Arroyo",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-dennis-dale-gonzales",
    position: "Sangguniang Bayan Member",
    name: "Dennis Dale V. Gonzales",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-noel-cabela",
    position: "Sangguniang Bayan Member",
    name: "Noel L. Cabela",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-nathanael-bernales-ii",
    position: "Sangguniang Bayan Member",
    name: "Nathanael C. Bernales II",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-ronie-leron",
    position: "Sangguniang Bayan Member",
    name: "Ronie S. Leron",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-melvin-madriaga",
    position: "Sangguniang Bayan Member",
    name: "Melvin B. Madriaga",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed on the Sangguniang Bayan roll in Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-noogine-pabilonia",
    position: "Sangguniang Bayan Member",
    name: "Noogine A. Pabilonia",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Listed as SB Member on Resolution No. 186-2026 (November 23, 2026) and October–November 2026 sessions; earlier 2026 resolutions listed him as ABC President.",
  },
  {
    id: "sb-julius-guan",
    position: "Sangguniang Bayan Member (ABC President)",
    name: "Julius N. Guan",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Ex-officio member representing the Liga ng mga Barangay (ABC President), as listed on Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-patricia-abaquin",
    position: "Sangguniang Bayan Member (SK President)",
    name: "Patricia C. Abaquin",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: RES_186_2026_URL,
    verifiedAt: "2026-12-14",
    note: "Ex-officio member representing the Sangguniang Kabataan Federation (SK President), as listed on Resolution No. 186-2026 (November 23, 2026) and the official Legislative directory.",
  },
  {
    id: "sb-secretary",
    position: "Secretary to the Sangguniang Bayan",
    name: "Anna Linda J. Cabrega",
    sourceId: "pagsanjan-legislative-portal",
    sourceUrl: "https://www.pagsanjanlaguna.com/legislative",
    verifiedAt: "2026-12-14",
    note: "Listed as Secretary to the Sangguniang Bayan on the official Legislative directory, the 2026 Citizen's Charter (printed p. 35), and November 2026 resolutions (Belen Valdez-Yaneza signed as Acting SB Secretary on November 23, 2026 during her absence).",
  },
];
