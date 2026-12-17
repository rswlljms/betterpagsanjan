import { independence } from "@/data/site";
import { dpwhArchive, dpwhProjects } from "@/data/projects/dpwh";
import { appropriations, projects } from "@/data/projects/projects";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/**
 * Read-only public project records with verification metadata.
 * Appropriations (funding authorized) and implementation records
 * (contracts as published) are kept separate — they are different
 * record kinds, never mixed.
 */
export function GET() {
  const reviewed = projects
    .map((p) => p.verification.verifiedAt ?? "")
    .sort()
    .at(-1);
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: reviewed && formatMonthYear(reviewed),
      dpwhArchive,
      count: projects.length,
      appropriations,
      implementations: dpwhProjects,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
