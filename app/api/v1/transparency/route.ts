import { independence } from "@/data/site";
import {
  getLatestTransparencyVerifiedAt,
  transparencyRecords,
} from "@/data/transparency/records";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/** Read-only transparency records with verification metadata. */
export function GET() {
  const latestReview = getLatestTransparencyVerifiedAt();
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: latestReview && formatMonthYear(latestReview),
      count: transparencyRecords.length,
      data: transparencyRecords,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
