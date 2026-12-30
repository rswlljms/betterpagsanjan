import {
  emergencyContacts,
  nationalHotline,
  nationalHotlineReviewedOn,
} from "@/data/emergency/contacts";
import { independence } from "@/data/site";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/** Read-only emergency contacts with provenance (AGENTS.md §18, §50). */
export function GET() {
  const reviewed = emergencyContacts.reduce<string>(
    (latest, { verification }) => {
      const date = verification.verifiedAt;
      return date && date > latest ? date : latest;
    },
    nationalHotlineReviewedOn,
  );
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: formatMonthYear(reviewed),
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
