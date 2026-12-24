import { independence } from "@/data/site";
import {
  dpwhArchive,
  dpwhArchiveStatus,
  dpwhProjects,
} from "@/data/projects/dpwh";
import {
  appropriations,
  projects,
  proposedProjects,
} from "@/data/projects/projects";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/**
 * Read-only public project records with verification metadata.
 * Appropriations (funding authorized), implementation records
 * (DPWH contracts as published), and FY2027 NEP / House Bill 10858
 * proposals are kept separate — they are different record kinds,
 * never mixed or summed.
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
      dpwhFy2026Notice: dpwhArchiveStatus.fy2026Notice,
      count: projects.length,
      appropriations,
      implementations: dpwhProjects,
      proposals: proposedProjects,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
