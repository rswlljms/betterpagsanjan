import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ProjectFinder } from "@/components/civic/project-finder";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import { dpwhArchive, dpwhArchiveStatus } from "@/data/projects/dpwh";
import { projects, PROJECTS_FY2026_TOTAL } from "@/data/projects/projects";
import { HGAB_METHODOLOGY_NOTICE } from "@/data/projects/proposals";
import { getSource } from "@/data/sources";
import { formatPesos } from "@/lib/format";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/projects"),
  title: "Public projects",
  description:
    "Find DPWH contracts (2016–2025), enacted GAA appropriations, and FY2027 NEP / House Bill 10858 proposed projects in Pagsanjan, Laguna. Search by contract ID, contractor, year, or location.",
};

export default function ProjectsPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-2 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Public projects
            </h1>
            <p className="mt-2 max-w-[64ch] text-sm leading-relaxed sm:text-base">
              Search DPWH contracts (2016–2025), enacted national GAA
              appropriations, and FY2027 NEP / House Bill 10858 proposed
              projects separately.
            </p>
          </div>
          <div className="text-sm lg:shrink-0 lg:text-right">
            <a
              href={getSource("dpwh-transparency")?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              DPWH Projects Portal (PCMA-Web){" "}
              <ExternalLink className="size-4" aria-hidden />
            </a>
            <p className="text-muted">
              DPWH archive · {dpwhArchive} ({dpwhArchiveStatus.coveredYears})
            </p>
          </div>
        </Container>
      </header>
      <Container className="pt-4 pb-10 sm:pt-6 sm:pb-14">
        <Suspense
          fallback={
            <DirectoryFallback
              links={projects.map((project) => ({
                href: "/projects/" + project.slug,
                label: [
                  project.year,
                  project.proposal
                    ? project.proposal.held
                      ? "Proposal · Unconfirmed match"
                      : "Proposal"
                    : (project.dpwh?.contractId ?? "Appropriation"),
                  project.displayName ?? project.name,
                ].join(" · "),
              }))}
            />
          }
        >
          <ProjectFinder />
        </Suspense>
        <CivicNotice
          className="mt-10"
          titleId="coverage"
          title="How to read these records"
          links={[
            {
              label: "Procurement explorer",
              href: "/transparency/procurement",
              prefetch: false,
            },
            {
              label: "Download projects (JSON)",
              href: "/api/v1/projects",
              download: "pagsanjan-projects.json",
            },
            {
              label: "DPWH dataset via BetterGov.PH",
              href: getSource("bettergov-dpwh")!.url!,
              external: true,
            },
            {
              label: "FY2026 budget browser",
              href: "https://budget.bettergov.ph/gaa/2026",
              external: true,
            },
            {
              label: "FY2027 NEP vs. House Bill 10858",
              href: "https://budget.bettergov.ph/hgab/2027",
              external: true,
            },
            { label: "Municipal finances", href: "/transparency" },
          ]}
        >
          <p>
            <strong>DPWH contracts ({dpwhArchiveStatus.coveredYears}):</strong>{" "}
            The Department of Public Works and Highways (DPWH) archive lists
            contracts by infrastructure year. A project may start in a later
            year. We included work that names Pagsanjan, Laguna in the contract
            or a specific project component. {dpwhArchiveStatus.fy2026Notice}
          </p>
          <p>
            <strong>National appropriations (GAA):</strong> Enacted funding
            authorized by the General Appropriations Act. The 14 FY2026 entries
            total <strong>{formatPesos(PROJECTS_FY2026_TOTAL)}</strong>, plus
            one FY2020 farm-to-market road. Some road entries name a route
            without identifying the municipality of each section. An
            appropriation and a contract can cover the same work — adding them
            would risk counting funds twice.
          </p>
          <p>
            <strong>
              Proposed projects (FY2027 NEP &amp; House Bill 10858):
            </strong>{" "}
            {HGAB_METHODOLOGY_NOTICE}
          </p>
          <p>
            BetterPagsanjan is independent. Check DPWH for current status. For
            local purchases, use the municipal procurement explorer.
          </p>
        </CivicNotice>
      </Container>
    </div>
  );
}
