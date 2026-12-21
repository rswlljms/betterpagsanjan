import { offices } from "@/data/government/offices";
import { LAST_CHECKED } from "@/data/sources";
import { independence } from "@/data/site";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/** Read-only government office directory with verification metadata. */
export function GET() {
  const reviewed = offices
    .map((office) => office.verification.verifiedAt ?? "")
    .sort()
    .at(-1);
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: reviewed ? formatMonthYear(reviewed) : LAST_CHECKED,
      count: offices.length,
      data: offices,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
