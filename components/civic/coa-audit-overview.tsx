import Link from "next/link";
import { ArrowUpRight, ChevronDown, ExternalLink } from "lucide-react";
import { AuditOpinionBadge } from "@/components/civic/finance-breakdown";
import { Container } from "@/components/ui/container";
import { coaPdfUrl, coaReports } from "@/data/transparency/coa";
import { formatPesos } from "@/lib/format";

type CoaReport = (typeof coaReports)[number];

function AuditOpinionTable({
  rows,
  caption,
}: {
  rows: CoaReport[];
  caption: string;
}) {
  return (
    <table className="w-full text-left text-xs tabular-nums sm:text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-line text-muted">
          <th scope="col" className="py-2 pr-2 font-medium">
            Year
          </th>
          <th scope="col" className="py-2 pr-2 font-medium">
            Opinion
          </th>
          <th scope="col" className="py-2 pr-2 font-medium">
            Findings
          </th>
          <th scope="col" className="py-2 text-right font-medium">
            Source
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line border-b border-line">
        {rows.map((row) => {
          const ao = row.municipalFinance.auditOpinion!;
          const findingsLabel =
            ao.opinion === "Unmodified"
              ? "None listed"
              : ao.opinion === "Qualified"
                ? `${ao.findings.length} ${ao.findings.length === 1 ? "finding" : "findings"}`
                : ao.opinion === "Not printed"
                  ? "Blank in COA table"
                  : "No submission";
          return (
            <tr key={row.year}>
              <th scope="row" className="pr-2 font-semibold">
                <Link
                  href={`/transparency/${row.slug}#audit-opinion`}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center gap-0.5 text-link underline underline-offset-2"
                >
                  {row.year}
                  <span className="sr-only"> COA audit opinion</span>
                  <ArrowUpRight
                    className="hidden size-3.5 sm:block"
                    aria-hidden
                  />
                </Link>
              </th>
              <td className="py-1.5 pr-2">
                <AuditOpinionBadge opinion={ao.opinion} />
              </td>
              <td className="py-1.5 pr-2 text-graphite">{findingsLabel}</td>
              <td className="py-1.5 text-right">
                <a
                  href={coaPdfUrl(row.year, ao.volume, ao.pdfPage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-end gap-1 font-medium text-link hover:underline"
                >
                  Vol. {ao.volume}
                  <span className="sr-only">
                    {" "}
                    PDF page {ao.pdfPage} for {row.year}
                  </span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                </a>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function BarangayAggregateTable({
  rows,
  caption,
}: {
  rows: CoaReport[];
  caption: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-right text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-2 pr-2 text-left font-medium">
              Year
            </th>
            <th scope="col" className="py-2 px-2 text-left font-medium">
              Filing
            </th>
            <th scope="col" className="py-2 px-2 font-medium">
              Income
            </th>
            <th scope="col" className="py-2 px-2 font-medium">
              Expenses
            </th>
            <th scope="col" className="py-2 pl-2 font-medium">
              Assets
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-b border-line">
          {rows.map((row) => {
            const brgy = row.municipalFinance.barangayAggregate!;
            return (
              <tr key={row.year}>
                <th scope="row" className="pr-2 text-left font-semibold">
                  <Link
                    href={`/transparency/${row.slug}#barangay-finances`}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center gap-0.5 text-link underline underline-offset-2"
                  >
                    {row.year}
                    <span className="sr-only"> combined barangay finances</span>
                    <ArrowUpRight
                      className="hidden size-3.5 sm:block"
                      aria-hidden
                    />
                  </Link>
                </th>
                {brgy.status === "reported" &&
                brgy.incomePhp !== undefined &&
                brgy.expensesPhp !== undefined &&
                brgy.assetsPhp !== undefined ? (
                  <>
                    <td className="px-2 py-1.5 text-left text-graphite">
                      {brgy.reportingBarangays}/{brgy.totalBarangays}
                    </td>
                    <td className="px-2 py-1.5 text-ink">
                      {formatPesos(brgy.incomePhp)}
                    </td>
                    <td className="px-2 py-1.5 text-graphite">
                      {formatPesos(brgy.expensesPhp)}
                    </td>
                    <td className="py-1.5 pl-2 text-graphite">
                      {formatPesos(brgy.assetsPhp)}
                    </td>
                  </>
                ) : (
                  <td colSpan={4} className="px-2 py-1.5 text-left text-muted">
                    {brgy.status === "misaligned"
                      ? "Omitted — COA’s printed Laguna table shifted rows"
                      : `0/${brgy.totalBarangays} barangays submitted financial statements`}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function CoaAuditOverview() {
  const auditRows = coaReports.filter(
    (row) => row.municipalFinance.auditOpinion !== undefined,
  );
  const recentAudit = auditRows.filter((row) => Number(row.year) >= 2017);
  const earlierAudit = auditRows.filter((row) => Number(row.year) < 2017);

  const barangayRows = coaReports.filter(
    (row) => row.municipalFinance.barangayAggregate !== undefined,
  );
  const recentBarangay = barangayRows.filter((row) => Number(row.year) >= 2020);
  const earlierBarangay = barangayRows.filter((row) => Number(row.year) < 2020);

  return (
    <section
      id="coa-audit-and-barangays"
      aria-labelledby="audit-overview-heading"
      className="border-b border-line bg-surface py-8 sm:py-10"
    >
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <h2
            id="audit-overview-heading"
            className="text-xl tracking-tight text-ink sm:text-2xl"
          >
            COA audit opinions (2008–2025)
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-graphite">
            Pagsanjan received three consecutive{" "}
            <strong className="font-semibold text-ink">Unmodified</strong>{" "}
            opinions from 2023 to 2025, following{" "}
            <strong className="font-semibold text-ink">Qualified</strong>{" "}
            opinions in 2008–2009 and 2011–2022. Open any year to read COA’s
            verbatim findings and verify the source PDF.
          </p>

          <div className="mt-4 rounded-xl border border-line bg-white px-4 py-2 sm:px-5">
            <AuditOpinionTable
              rows={recentAudit}
              caption="COA audit opinions for Pagsanjan, 2017 to 2025."
            />

            {earlierAudit.length > 0 ? (
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
                  <span>
                    Earlier audit opinions (2008–2016 · {earlierAudit.length}{" "}
                    years)
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 bp-disclosure-chevron group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div className="pb-2">
                  <AuditOpinionTable
                    rows={earlierAudit}
                    caption="COA audit opinions for Pagsanjan, 2008 to 2016."
                  />
                </div>
              </details>
            ) : null}
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-muted">
            Compiled directly from COA Volume II (2014–2025) and Volume III /
            III-A (2008–2013). Earlier COA reports (2002–2007) did not publish
            per-municipality audit opinion tables.
          </p>
        </div>

        <div className="min-w-0">
          <h2
            id="barangay-finances-overview-heading"
            className="text-xl tracking-tight text-ink sm:text-2xl"
          >
            Combined barangay finances
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-graphite">
            Aggregated finances of Pagsanjan’s 16 barangays from COA’s Barangay
            Financial Profile.{" "}
            <strong className="font-semibold text-ink">
              Separate from municipal government accounts
            </strong>{" "}
            — do not add these totals to municipal revenue or assets.
          </p>

          <div className="mt-4 rounded-xl border border-line bg-white px-4 py-2 sm:px-5">
            <BarangayAggregateTable
              rows={recentBarangay}
              caption="Combined finances of reporting Pagsanjan barangays, 2020 to 2025."
            />

            {earlierBarangay.length > 0 ? (
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
                  <span>
                    Earlier barangay profiles (2010–2019 ·{" "}
                    {earlierBarangay.length} years)
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 bp-disclosure-chevron group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div className="pb-2">
                  <BarangayAggregateTable
                    rows={earlierBarangay}
                    caption="Combined finances of reporting Pagsanjan barangays, 2010 to 2019."
                  />
                </div>
              </details>
            ) : null}
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-muted">
            Totals cover only barangays that submitted financial statements (15
            of 16 in 2025; 16 of 16 in 2020–2024). CY 2019 is omitted because
            COA’s printed Laguna table shifts columns across municipality rows.
            Open a year for liabilities, equity, and the exact PDF page.
          </p>
        </div>
      </Container>
    </section>
  );
}
