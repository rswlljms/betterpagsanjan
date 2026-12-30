import { proposalDatasets } from "@/data/projects/proposals";
import Link from "next/link";
import { ArrowRight, FileText, Info, MapPin } from "lucide-react";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { progressNote } from "@/data/projects/dpwh";
import { projectStatusLabels } from "@/data/projects/projects";
import { formatPesos } from "@/lib/format";
import type { PublicProject } from "@/types/civic";

export function ProjectCard({ project }: { project: PublicProject }) {
  const { dpwh, proposal } = project;
  return (
    <Link
      href={`/projects/${project.slug}`}
      prefetch={false}
      className="group flex h-full flex-col rounded-lg border border-line bg-white p-4 transition-[border-color,background-color,scale] duration-150 ease-[var(--ease-out)] hover:border-primary-300 hover:bg-primary-50/40 active:border-primary-300 active:bg-primary-50/60 active:opacity-100 motion-safe:active:scale-[0.99] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted tabular-nums">
        <span>
          {dpwh
            ? `${project.year} · ${dpwh.contractId}`
            : proposal
              ? `FY${project.year} · ${proposalDatasets[proposal.dataset].short}`
              : `FY${project.year} · GAA`}
        </span>
        {proposal ? (
          <Badge variant={proposal.held ? "warning" : "primary"}>
            {proposal.held ? (
              <Info className="size-3.5 shrink-0" aria-hidden />
            ) : null}
            {proposal.statusLabel}
          </Badge>
        ) : (
          <Badge
            variant={
              project.status === "completed"
                ? "neutral"
                : project.status === "cancelled"
                  ? "warning"
                  : "primary"
            }
          >
            {dpwh ? <span className="sr-only">Reported status </span> : null}
            {projectStatusLabels[project.status]}
          </Badge>
        )}
      </div>
      <h3 className="mt-3 text-base leading-snug text-ink group-hover:text-link group-hover:underline">
        {project.displayName ?? project.name}
      </h3>
      {dpwh ? (
        <div className="mt-2 space-y-1 text-sm leading-relaxed text-muted">
          <p>
            {dpwh.category} · {dpwh.progressPercent}% progress
          </p>
          {dpwh.contractor ? (
            <p className="text-xs leading-relaxed text-graphite [overflow-wrap:anywhere]">
              <span className="sr-only">Contractor </span>
              {dpwh.contractor}
            </p>
          ) : null}
          {progressNote(dpwh) ? (
            <p className="flex items-center gap-1.5 font-medium text-amber-900">
              <Info className="size-4 shrink-0" aria-hidden />
              Status and progress differ
            </p>
          ) : null}
          {dpwh.siteCount ? (
            <p>One of {dpwh.siteCount} sites across Laguna</p>
          ) : null}
        </div>
      ) : proposal ? (
        <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
          {project.location ? (
            <p className="flex items-start gap-1">
              <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden />
              <span>{project.location}</span>
            </p>
          ) : null}
          <p className="text-xs leading-relaxed text-graphite [overflow-wrap:anywhere]">
            {proposal.program} ·{" "}
            {proposal.office ?? "Implementing office unavailable"}
          </p>
          {proposal.held ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-amber-900">
              <Info className="size-4 shrink-0" aria-hidden />
              Possible match, unconfirmed
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 flex items-start gap-1 text-sm leading-relaxed text-muted">
          <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden />
          {project.location}
        </p>
      )}
      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          {proposal ? (
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted">FY2027 NEP</p>
                <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums sm:text-base">
                  {proposal.nepPhp === null
                    ? "Not listed"
                    : formatPesos(proposal.nepPhp)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted">House Bill (3R)</p>
                <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums sm:text-base">
                  {proposal.houseThirdReadingPhp === null
                    ? "Not listed"
                    : formatPesos(proposal.houseThirdReadingPhp)}
                </p>
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="text-xs text-muted">
                {dpwh
                  ? dpwh.siteCount
                    ? "Budget for all sites"
                    : "DPWH project budget"
                  : "Authorized funding"}
              </p>
              <p className="mt-0.5 text-base font-semibold text-ink tabular-nums">
                {dpwh
                  ? dpwh.budgetPhp === null
                    ? "Unavailable"
                    : formatPesos(dpwh.budgetPhp)
                  : project.budget?.split(" — ")[0]}
              </p>
            </div>
          )}
          <ArrowRight className="size-4 shrink-0 text-link" aria-hidden />
        </div>
        <div className="mt-2 text-xs text-muted">
          {dpwh ? (
            <span className="inline-flex items-center gap-1">
              <FileText className="size-3.5 shrink-0" aria-hidden />
              DPWH · Checked {project.lastChecked}
            </span>
          ) : proposal ? (
            <span className="inline-flex items-center gap-1">
              <FileText className="size-3.5 shrink-0" aria-hidden />
              BetterGov.PH · Checked {project.lastChecked}
            </span>
          ) : (
            <VerificationBadge verification={project.verification} />
          )}
        </div>
      </div>
    </Link>
  );
}
