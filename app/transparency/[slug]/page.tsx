import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  FileText,
} from "lucide-react";
import { Breadcrumbs } from "@/components/civic/breadcrumbs";
import {
  AuditOpinionBadge,
  FinanceBreakdown,
} from "@/components/civic/finance-breakdown";
import { FinanceYears } from "@/components/civic/finance-years";
import { SourceAttribution } from "@/components/civic/source-attribution";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getLegislativeBySlug } from "@/data/legislative/documents";
import { getSource } from "@/data/sources";
import { coaPdfUrl, coaReports } from "@/data/transparency/coa";
import {
  getTransparencyByCategory,
  getTransparencyBySlug,
  getTransparencyDocumentFormat,
  transparencyCategories,
  transparencyRecords,
} from "@/data/transparency/records";
import { formatLongDate, formatMonthYear, formatPesos } from "@/lib/format";
import { canonical } from "@/lib/metadata";

interface TransparencyDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return transparencyRecords.map((record) => ({ slug: record.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: TransparencyDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const record = getTransparencyBySlug(slug);
  if (!record) return {};
  return {
    ...canonical(`/transparency/${record.slug}`),
    title: record.title,
    description: record.description,
  };
}

function getHostname(url?: string): string | null {
  if (!url || url.startsWith("/")) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function formatLegislationLabel(label: string): string {
  if (label !== label.toUpperCase()) return label;
  return label
    .toLowerCase()
    .replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

export default async function TransparencyDetailPage({
  params,
}: TransparencyDetailPageProps) {
  const { slug } = await params;
  const record = getTransparencyBySlug(slug);
  if (!record) notFound();

  const categoryName =
    transparencyCategories.find((area) => area.id === record.category)?.name ??
    record.category;
  const source = record.verification.sourceId
    ? getSource(record.verification.sourceId)
    : undefined;
  const documentHref = record.documentUrl ?? record.sourceUrl;
  const documentFormat = getTransparencyDocumentFormat(documentHref);
  const documentHost = getHostname(documentHref);
  const isArchivedDisclosure = source?.id === "pagsanjan-lgu-website";
  const profile = record.municipalFinance;
  const balanceSheet = profile?.separateStatements;
  const cashFlowSchedule = profile?.cashFlow?.separateSchedule;
  const auditOpinion = profile?.auditOpinion;
  const barangayAggregate = profile?.barangayAggregate;
  const mirror = profile ? getSource("bettergov-coa") : undefined;

  const relatedDoc = record.relatedLegislativeSlug
    ? getLegislativeBySlug(record.relatedLegislativeSlug)
    : undefined;
  const relatedHref = relatedDoc
    ? relatedDoc.documentType === "ordinance"
      ? `/ordinances/${relatedDoc.slug}`
      : `/resolutions/${relatedDoc.slug}`
    : undefined;

  const siblingRecords = getTransparencyByCategory(record.category).filter(
    (item) => item.slug !== record.slug && !item.municipalFinance,
  );

  const formatLongLabel =
    documentFormat === "PDF"
      ? "PDF document"
      : documentFormat === "Image"
        ? "Image file"
        : documentFormat === "Web page"
          ? "Web page"
          : null;

  const openDocumentLabel =
    documentFormat === "PDF"
      ? "Open original PDF"
      : documentFormat === "Image"
        ? "Open image"
        : documentFormat === "Web page"
          ? "Open official page"
          : "Open original document";

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-6 sm:py-9">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Transparency", href: "/transparency" },
              { label: record.title },
            ]}
          />
          <h1 className="mt-4 max-w-[32ch] text-[1.65rem] leading-tight tracking-tight text-ink tabular-nums sm:text-4xl">
            {record.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm text-muted">
            <VerificationBadge verification={record.verification} />
            <Badge variant="primary">{categoryName}</Badge>
            {record.year ? (
              <Badge variant="outline" className="tabular-nums">
                {record.year}
              </Badge>
            ) : null}
            {documentFormat ? (
              <Badge variant="neutral">{documentFormat}</Badge>
            ) : null}
            {auditOpinion ? (
              <AuditOpinionBadge opinion={auditOpinion.opinion} />
            ) : null}
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
          <div className="min-w-0 max-w-[68ch]">
            <p className="text-base leading-relaxed text-graphite">
              {record.description}
            </p>

            {profile ? (
              <FinanceBreakdown profile={profile} year={record.year ?? ""} />
            ) : null}

            {documentHref ? (
              <section
                aria-labelledby="official-document-heading"
                className="mt-6 rounded-xl border border-line bg-surface p-5"
              >
                <h2
                  id="official-document-heading"
                  className="text-base font-semibold text-ink"
                >
                  {profile
                    ? `COA annual financial report${auditOpinion && auditOpinion.volume !== profile.volume ? `s (Volumes ${profile.volume} & ${auditOpinion.volume})` : `, Volume ${profile.volume}`}`
                    : isArchivedDisclosure
                      ? "Archived municipal statement"
                      : "Original official document"}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a
                    href={documentHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonStyles({ variant: "primary" })}
                  >
                    {profile
                      ? `Open PDF at page ${profile.pdfPage}`
                      : openDocumentLabel}
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                  {isArchivedDisclosure ? (
                    <Link
                      href="/government#municipal-hall"
                      className={buttonStyles({ variant: "secondary" })}
                    >
                      Municipal Hall contact details
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  ) : null}
                  {balanceSheet ? (
                    <a
                      href={coaPdfUrl(
                        record.year ?? "",
                        profile.volume,
                        balanceSheet.balanceSheetPdfPage,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonStyles({ variant: "secondary" })}
                    >
                      Balance sheet (PDF p. {balanceSheet.balanceSheetPdfPage})
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  ) : null}
                  {cashFlowSchedule ? (
                    <a
                      href={coaPdfUrl(
                        record.year ?? "",
                        profile.volume,
                        cashFlowSchedule.pdfPage,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonStyles({ variant: "secondary" })}
                    >
                      Cash flows (PDF p. {cashFlowSchedule.pdfPage})
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  ) : null}
                  {auditOpinion ? (
                    <a
                      href={coaPdfUrl(
                        record.year ?? "",
                        auditOpinion.volume,
                        auditOpinion.pdfPage,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonStyles({ variant: "secondary" })}
                    >
                      Audit opinion (Vol. {auditOpinion.volume}, PDF p.{" "}
                      {auditOpinion.pdfPage})
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  ) : null}
                  {barangayAggregate ? (
                    <a
                      href={coaPdfUrl(
                        record.year ?? "",
                        barangayAggregate.volume,
                        barangayAggregate.pdfPage,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonStyles({ variant: "secondary" })}
                    >
                      Barangay profile (PDF p. {barangayAggregate.pdfPage})
                      <ExternalLink className="size-4" aria-hidden />
                    </a>
                  ) : null}
                  {profile && mirror?.url ? (
                    <p className="w-full text-sm leading-relaxed text-muted">
                      COA report PDFs are hosted by{" "}
                      <a
                        href={mirror.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-link underline hover:text-primary-800"
                      >
                        BetterGov.PH
                      </a>
                      . Pagsanjan’s 2002–2025 COA archive on BetterGov.PH is
                      linked below.
                    </p>
                  ) : isArchivedDisclosure && record.sourceUrl ? (
                    <p className="w-full text-sm leading-relaxed text-muted">
                      BetterPagsanjan hosts an unchanged copy of the{" "}
                      <a
                        href={record.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-link underline hover:text-primary-800"
                      >
                        original scan on the Internet Archive
                      </a>
                      .
                    </p>
                  ) : documentHost ? (
                    <span className="text-xs text-muted">
                      Opens external host ({documentHost})
                    </span>
                  ) : null}
                </div>
              </section>
            ) : null}

            {relatedDoc && relatedHref ? (
              <section
                aria-labelledby="related-legislation-heading"
                className="mt-6 rounded-xl border border-line bg-white p-5"
              >
                <div className="flex items-start gap-3">
                  <FileText
                    className="mt-0.5 size-5 shrink-0 text-link"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <h2
                      id="related-legislation-heading"
                      className="text-base font-semibold text-ink"
                    >
                      Related{" "}
                      {relatedDoc.documentType === "ordinance"
                        ? "ordinance"
                        : "resolution"}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-graphite">
                      {formatLegislationLabel(
                        relatedDoc.number ?? relatedDoc.title,
                      )}
                      {relatedDoc.date
                        ? ` · Approved ${formatLongDate(relatedDoc.date)}`
                        : ""}
                    </p>
                    <Link
                      href={relatedHref}
                      className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline"
                    >
                      View in{" "}
                      {relatedDoc.documentType === "ordinance"
                        ? "Ordinances"
                        : "Resolutions"}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </section>
            ) : null}

            <SourceAttribution
              className="mt-6"
              sourceId={record.verification.sourceId}
              sourceUrl={record.verification.sourceUrl ?? record.sourceUrl}
              lastChecked={record.lastChecked}
              note={record.verification.note}
            />

            <p className="mt-6 text-sm leading-relaxed text-muted">
              BetterPagsanjan is an independent project. For official use, check
              the source document linked above.
            </p>
          </div>

          <aside aria-label="Record details" className="space-y-6">
            <div className="rounded-xl border border-line bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink">Record summary</h2>
              <dl className="mt-3 divide-y divide-line text-sm">
                <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                  <dt className="text-muted">Category</dt>
                  <dd className="text-right font-medium text-ink">
                    <Link
                      href={`/transparency?category=${record.category}#records`}
                      className="text-link hover:underline"
                    >
                      {categoryName}
                    </Link>
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-muted">Year</dt>
                  <dd className="text-right font-medium text-ink tabular-nums">
                    {record.year ? (
                      <Link
                        href={`/transparency?year=${record.year}#records`}
                        className="text-link hover:underline"
                      >
                        {record.year}
                      </Link>
                    ) : (
                      <span className="text-muted">Not dated</span>
                    )}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-muted">Publisher</dt>
                  <dd className="text-right font-medium text-ink">
                    {source?.organization ??
                      source?.name ??
                      "Municipality of Pagsanjan"}
                  </dd>
                </div>

                {formatLongLabel ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-muted">Format</dt>
                    <dd className="text-right font-medium text-ink">
                      {formatLongLabel}
                    </dd>
                  </div>
                ) : null}

                {auditOpinion ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-muted">Audit opinion</dt>
                    <dd className="text-right font-medium text-ink">
                      <a
                        href="#audit-opinion"
                        className="text-link hover:underline"
                      >
                        {auditOpinion.opinion}
                        {auditOpinion.findings.length > 0
                          ? ` (${auditOpinion.findings.length})`
                          : ""}
                      </a>
                    </dd>
                  </div>
                ) : null}

                {profile?.cashFlow ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-muted">Ending cash</dt>
                    <dd className="text-right font-medium text-ink tabular-nums">
                      <a
                        href="#cash-flow"
                        className="text-link hover:underline"
                      >
                        {formatPesos(profile.cashFlow.endingPhp)}
                      </a>
                    </dd>
                  </div>
                ) : null}

                {barangayAggregate ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-muted">Barangays</dt>
                    <dd className="text-right font-medium text-ink tabular-nums">
                      <a
                        href="#barangay-finances"
                        className="text-link hover:underline"
                      >
                        {barangayAggregate.status === "reported"
                          ? `${barangayAggregate.reportingBarangays}/${barangayAggregate.totalBarangays} reported`
                          : barangayAggregate.status === "not-submitted"
                            ? "0/16 submitted"
                            : "Omitted (misaligned)"}
                      </a>
                    </dd>
                  </div>
                ) : null}

                {record.verification.verifiedAt ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-muted">Verified</dt>
                    <dd className="text-right font-medium text-ink">
                      {formatMonthYear(record.verification.verifiedAt)}
                    </dd>
                  </div>
                ) : null}

                {record.lastChecked ? (
                  <div className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
                    <dt className="text-muted">Last checked</dt>
                    <dd className="text-right font-medium text-ink">
                      {record.lastChecked}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {record.category === "financial" ? (
              <FinanceYears reports={coaReports} currentSlug={record.slug} />
            ) : null}

            {siblingRecords.length > 0 ? (
              <div className="rounded-xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold text-ink">
                  More in {categoryName.toLowerCase()}
                </h2>
                <ul className="mt-2 divide-y divide-line">
                  {siblingRecords.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/transparency/${item.slug}`}
                        className="group flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-medium text-link tabular-nums hover:underline"
                      >
                        <span>{item.title}</span>
                        <ChevronRight
                          className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-link"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Link
              href="/transparency"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden />
              All transparency records
            </Link>
          </aside>
        </div>
      </Container>
    </div>
  );
}
