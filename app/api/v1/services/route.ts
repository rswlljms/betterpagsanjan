import { services } from "@/data/services";
import { LAST_CHECKED } from "@/data/sources";
import { independence } from "@/data/site";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/** Read-only service finder records with verification metadata. */
export function GET() {
  const reviewed = services
    .map((service) => service.verification.verifiedAt ?? "")
    .sort()
    .at(-1);
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: reviewed ? formatMonthYear(reviewed) : LAST_CHECKED,
      count: services.length,
      data: services,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
