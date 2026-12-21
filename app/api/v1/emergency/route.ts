import { emergencyContacts, nationalHotline } from "@/data/emergency/contacts";
import { LAST_CHECKED } from "@/data/sources";
import { independence } from "@/data/site";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/** Read-only emergency contacts with provenance (AGENTS.md §18, §50). */
export function GET() {
  const reviewed = emergencyContacts
    .map((contact) => contact.verification.verifiedAt ?? "")
    .sort()
    .at(-1);
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: reviewed ? formatMonthYear(reviewed) : LAST_CHECKED,
      note: "Local numbers can change. In a life-threatening emergency, call 911 first.",
      data: { nationalHotline, contacts: emergencyContacts },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
