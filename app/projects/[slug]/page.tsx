import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, ExternalLink, FileText, Info } from "lucide-react";
import { Breadcrumbs } from "@/components/civic/breadcrumbs";
import { SourceAttribution } from "@/components/civic/source-attribution";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  getProjectBySlug,
  projectStatusLabels,
  projects,
} from "@/data/projects/projects";
import { dpwhArchive, progressNote } from "@/data/projects/dpwh";
import { formatLongDate, formatPesos } from "@/lib/format";
import { canonical } from "@/lib/metadata";
import type { DpwhContract } from "@/types/civic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    ...canonical(`/projects/${project.slug}`),
    title: project.dpwh
      ? `${project.dpwh.contractId} · ${project.displayName ?? project.name}`
      : project.name,
    description: project.description,
  };
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-ink tabular-nums [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

function ContractAmounts({ contract }: { contract: DpwhContract }) {
  const { budgetPhp, approvedBudgetPhp, awardAmountPhp, siteCount } = contract;
  return (
    <section className="mt-8" aria-labelledby="amounts-heading">
      <h2 id="amounts-heading" className="text-xl tracking-tight">
        {siteCount ? `Amounts for all ${siteCount} sites` : "Contract amounts"}
      </h2>
      <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
        <Detail label="DPWH project budget">
          {budgetPhp === null ? "Unavailable" : formatPesos(budgetPhp)}
        </Detail>
        <Detail label="Approved budget (ABC)">
          {formatPesos(approvedBudgetPhp)}
        </Detail>
        <Detail label="Award amount">
          {awardAmountPhp === null
            ? "Unavailable"
            : formatPesos(awardAmountPhp)}
        </Detail>
        {contract.sourceOfFunds ? (
          <Detail label="Source of funds">{contract.sourceOfFunds}</Detail>
        ) : null}
      </dl>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        DPWH lists a project budget, an approved budget for the contract (ABC)
        and an award amount in separate fields. Adding them would double count
        funding. These figures do not establish how much was paid.
      </p>
    </section>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const { dpwh, verification } = project;
  const statusNote = dpwh && progressNote(dpwh);

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-6 sm:py-9">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Public projects", href: "/projects" },
              {
                label: dpwh?.contractId ?? project.displayName ?? project.name,
              },
            ]}
          />
          <h1 className="mt-4 max-w-[40ch] text-[1.65rem] leading-tight tracking-tight text-ink sm:text-4xl">
            {project.displayName ?? project.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Badge variant="primary">
              {dpwh ? `DPWH · ${dpwh.contractId}` : "National appropriation"}
            </Badge>
            <Badge variant="outline">
              {dpwh ? "Infrastructure year" : "Fiscal year"} {project.year}
            </Badge>
            {dpwh ? (
              <span>Archive checked {project.lastChecked}</span>
            ) : (
              <VerificationBadge verification={verification} />
            )}
          </div>
        </Container>
      </header>

      <Container className="grid gap-8 py-7 sm:py-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12">
        <div className="min-w-0 max-w-[70ch]">
          <h2 className="text-xl tracking-tight">
            {dpwh ? "Contract details" : "Funding details"}
          </h2>
          {dpwh ? (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Status and progress reflect the {dpwhArchive} archive. Check DPWH
              for updates.
            </p>
          ) : (
            <p className="mt-2 leading-relaxed text-graphite">
              {project.description}
            </p>
          )}
          {statusNote ? (
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {statusNote}
            </p>
          ) : null}
          {dpwh?.siteCount ? (
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {`This contract covers ${dpwh.siteCount} sites across Laguna. The figures apply to the entire contract. The Pagsanjan amount is unavailable.`}
            </p>
          ) : null}

          <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
            {project.location ? (
              <Detail label="Location">{project.location}</Detail>
            ) : null}
            {project.implementingOffice ? (
              <Detail label="Implementing office">
                {project.implementingOffice}
              </Detail>
            ) : null}
            {dpwh ? (
              <>
                <Detail label="Contract ID">{dpwh.contractId}</Detail>
                {dpwh.localComponentId ? (
                  <Detail label="Pagsanjan component">
                    {dpwh.localComponentId}
                  </Detail>
                ) : null}
                <Detail label="Work type">{dpwh.category}</Detail>
                <Detail label="Contractor">
                  {dpwh.contractor ?? "Unavailable"}
                </Detail>
                <Detail label="Reported status">{dpwh.reportedStatus}</Detail>
                <Detail label="Reported progress">
                  {dpwh.progressPercent}%
                </Detail>
              </>
            ) : (
              <>
                <Detail label="Funding status">
                  {projectStatusLabels[project.status]}
                </Detail>
                <Detail label="Appropriation">{project.budget}</Detail>
              </>
            )}
            {project.startDate ? (
              <Detail label="Start date">
                {formatLongDate(project.startDate)}
              </Detail>
            ) : null}
            {project.targetCompletion ? (
              <Detail label="Listed completion date">
                {formatLongDate(project.targetCompletion)}
              </Detail>
            ) : null}
          </dl>

          {dpwh ? <ContractAmounts contract={dpwh} /> : null}
          {project.displayName ? (
            <div className="mt-8">
              <h2 className="text-base">
                {dpwh ? "Description in the DPWH archive" : "Name in the GAA"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-graphite [overflow-wrap:anywhere]">
                {project.name}
              </p>
            </div>
          ) : null}
        </div>

        <aside aria-label="Project sources" className="min-w-0">
          <h2 className="text-xl tracking-tight">Source documents</h2>
          {dpwh ? (
            <div className="mt-4">
              <a
                href={dpwh.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({
                  className: "w-full px-4 text-center",
                })}
              >
                <FileText className="size-4 shrink-0" aria-hidden />
                {dpwh.documentLabel} (PDF)
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </a>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                DPWH document ·{" "}
                {dpwh.documentUrl.startsWith("https://dcs.infrawatch.ph/")
                  ? "Copy hosted by InfraWatch"
                  : "Hosted by DPWH"}
              </p>
            </div>
          ) : null}
          {project.sourceUrl ? (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              {dpwh
                ? "Check the DPWH portal"
                : "Open the BetterGov.PH budget browser"}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          ) : null}
          <SourceAttribution
            className="mt-4"
            sourceId={verification.sourceId}
            sourceUrl={verification.sourceUrl ?? project.sourceUrl}
            lastChecked={project.lastChecked}
            note={
              dpwh
                ? (dpwh.note ??
                  "Use the contract ID to find this record in the linked archive.")
                : verification.note
            }
          />
          <Link
            href="/projects"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> All public projects
          </Link>
        </aside>
      </Container>
    </div>
  );
}
