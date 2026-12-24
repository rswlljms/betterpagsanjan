import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  MinusCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { coaPdfUrl } from "@/data/transparency/coa";
import { formatPesos } from "@/lib/format";
import type { CoaAuditOpinionStatus, MunicipalFinance } from "@/types/civic";

function Amount({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
      <dt>{label}</dt>
      <dd className="ml-auto text-right font-medium tabular-nums">
        {formatPesos(value)}
      </dd>
    </div>
  );
}

export function AuditOpinionBadge({
  opinion,
}: {
  opinion: CoaAuditOpinionStatus;
}) {
  if (opinion === "Unmodified") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
        Unmodified
      </Badge>
    );
  }
  if (opinion === "Qualified") {
    return (
      <Badge variant="warning">
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
        Qualified
      </Badge>
    );
  }
  return (
    <Badge variant="neutral">
      <MinusCircle className="size-3.5 shrink-0" aria-hidden />
      {opinion}
    </Badge>
  );
}

export function FinanceBreakdown({
  profile,
  year,
}: {
  profile: MunicipalFinance;
  year: string;
}) {
  const {
    separateStatements,
    adjustments,
    netResultPhp,
    cashFlow,
    auditOpinion,
    barangayAggregate,
  } = profile;
  const result =
    profile.incomeLabel === "Revenue"
      ? netResultPhp < 0
        ? "Reported deficit"
        : "Reported surplus"
      : "Reported net income";

  const cashFlowSchedule = cashFlow?.separateSchedule;

  return (
    <>
      <section aria-labelledby="performance-heading" className="mt-7">
        <h2 id="performance-heading" className="text-xl text-ink">
          Income and expenses
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          {adjustments.length
            ? "COA includes the adjustments below when reporting the year’s result. Negative amounts reduce the result."
            : "The result is the amount COA published for the year."}
        </p>
        <dl className="mt-3 divide-y divide-line border-t border-line text-sm sm:text-base">
          <Amount label={profile.incomeLabel} value={profile.incomePhp} />
          <Amount
            label={separateStatements ? "Operating expenses" : "Expenses"}
            value={profile.expensesPhp}
          />
          {separateStatements ? (
            <Amount
              label="Financial expenses"
              value={separateStatements.financialExpensesPhp}
            />
          ) : null}
          {adjustments.map(({ label, amountPhp }) => (
            <Amount key={label} label={label} value={amountPhp} />
          ))}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-b-lg bg-primary-50 px-3 py-3 font-semibold text-primary-800">
            <dt>{result}</dt>
            <dd className="ml-auto tabular-nums">
              {formatPesos(netResultPhp)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="position-heading" className="mt-7">
        <h2 id="position-heading" className="text-xl text-ink">
          Year-end financial position
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Assets are resources the municipality controls. Liabilities are what
          it owes.
          {separateStatements
            ? " This balance sheet lists deferred credits separately from liabilities."
            : null}
        </p>
        <dl className="mt-3 divide-y divide-line border-y border-line text-sm sm:text-base">
          <Amount label="Assets" value={profile.assetsPhp} />
          <Amount label="Liabilities" value={profile.liabilitiesPhp} />
          {separateStatements ? (
            <Amount
              label="Deferred credits"
              value={separateStatements.deferredCreditsPhp}
            />
          ) : null}
          <Amount label="Equity" value={profile.equityPhp} />
        </dl>
      </section>

      <section
        id="cash-flow"
        aria-labelledby="cash-flow-heading"
        className="mt-7"
      >
        <h2 id="cash-flow-heading" className="text-xl text-ink">
          Cash flow
        </h2>
        {cashFlow ? (
          <>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {cashFlowSchedule
                ? `Published in COA’s Aggregate Statement of Cash Flows (Volume ${profile.volume}, printed p. ${cashFlowSchedule.printedPage}). Negative amounts mean net cash outflows.`
                : "Cash balances and net cash movement from COA’s municipal financial profile. Negative amounts mean more cash went out than came in."}
            </p>
            <dl className="mt-3 divide-y divide-line border-t border-line text-sm sm:text-base">
              <Amount
                label="Cash at beginning of year"
                value={cashFlow.beginningPhp}
              />
              {cashFlowSchedule ? (
                <>
                  <Amount
                    label="Net cash from operating activities"
                    value={cashFlowSchedule.operatingNetPhp}
                  />
                  <Amount
                    label="Net cash from investing activities"
                    value={cashFlowSchedule.investingNetPhp}
                  />
                  <Amount
                    label="Net cash from financing activities"
                    value={cashFlowSchedule.financingNetPhp}
                  />
                </>
              ) : null}
              <Amount
                label="Net cash provided by (used in)"
                value={cashFlow.netChangePhp}
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-b-lg bg-primary-50 px-3 py-3 font-semibold text-primary-800">
                <dt>Cash at year-end</dt>
                <dd className="ml-auto tabular-nums">
                  {formatPesos(cashFlow.endingPhp)}
                </dd>
              </div>
            </dl>
            {cashFlowSchedule ? (
              <p className="mt-2">
                <a
                  href={coaPdfUrl(
                    year,
                    profile.volume,
                    cashFlowSchedule.pdfPage,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                >
                  Open cash flow schedule (PDF p. {cashFlowSchedule.pdfPage})
                  <ExternalLink className="size-4" aria-hidden />
                </a>
              </p>
            ) : null}
          </>
        ) : (
          <p className="mt-2 rounded-lg border border-line bg-surface p-4 text-sm leading-relaxed text-graphite">
            COA’s CY {year} Volume {profile.volume} report publishes national
            cash flow summaries by LGU class but does not include a
            per-municipality cash flow schedule for Pagsanjan.
          </p>
        )}
      </section>

      <p className="mt-4 text-sm leading-relaxed text-muted">
        {profile.sourceUnit === "thousand pesos"
          ? "COA gives municipal amounts in thousands of pesos. We show them in pesos and keep COA’s totals, so rounding can leave small differences."
          : "These municipal amounts include the centavos printed in the COA report."}{" "}
        Reporting formats vary across years. These figures describe the
        municipal government’s accounts, separate from barangay finances and
        budget approvals.
      </p>

      {auditOpinion ? (
        <section
          id="audit-opinion"
          aria-labelledby="audit-opinion-heading"
          className="mt-8 border-t border-slate-300 pt-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="audit-opinion-heading" className="text-xl text-ink">
              COA audit opinion
            </h2>
            <AuditOpinionBadge opinion={auditOpinion.opinion} />
          </div>

          <p className="mt-2 text-sm leading-relaxed text-graphite">
            {auditOpinion.opinion === "Unmodified"
              ? `COA rendered an unmodified opinion on Pagsanjan’s ${year} financial statements, with no qualification reasons listed in the summary table.`
              : auditOpinion.opinion === "Qualified"
                ? `COA rendered a qualified opinion on Pagsanjan’s ${year} financial statements based on the ${auditOpinion.findings.length === 1 ? "matter" : `${auditOpinion.findings.length} matters`} quoted verbatim below from COA’s Summary of Audit Opinions.`
                : auditOpinion.note}
          </p>

          {auditOpinion.reportedLabel &&
          auditOpinion.reportedLabel !== auditOpinion.opinion ? (
            <p className="mt-1 text-xs text-muted">
              Printed by COA as “{auditOpinion.reportedLabel}”.
            </p>
          ) : null}

          {auditOpinion.findings.length > 0 ? (
            <ol className="mt-4 space-y-3">
              {auditOpinion.findings.map((finding, index) => (
                <li
                  key={`${finding.pdfPage}-${index}`}
                  className="rounded-r-lg border-l-2 border-amber-500 bg-surface px-4 py-3 text-sm leading-relaxed text-ink"
                >
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                    COA finding {index + 1} · Volume {auditOpinion.volume}, PDF
                    p. {finding.pdfPage}
                  </p>
                  <p className="mt-1.5 text-graphite">{finding.text}</p>
                  {finding.note ? (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      Note: {finding.note}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : null}

          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <a
              href={coaPdfUrl(year, auditOpinion.volume, auditOpinion.pdfPage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Open audit opinion in Volume {auditOpinion.volume} (printed{" "}
              {auditOpinion.endPrintedPage
                ? `pp. ${auditOpinion.printedPage}–${auditOpinion.endPrintedPage}`
                : `p. ${auditOpinion.printedPage}`}
              , PDF{" "}
              {auditOpinion.endPdfPage
                ? `pp. ${auditOpinion.pdfPage}–${auditOpinion.endPdfPage}`
                : `p. ${auditOpinion.pdfPage}`}
              )
              <ExternalLink className="size-4 shrink-0" aria-hidden />
            </a>
          </p>
        </section>
      ) : null}

      {barangayAggregate ? (
        <section
          id="barangay-finances"
          aria-labelledby="barangay-finances-heading"
          className="mt-8 border-t border-slate-300 pt-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="barangay-finances-heading" className="text-xl text-ink">
              Combined barangay finances
            </h2>
            <Badge variant="outline" className="tabular-nums">
              {barangayAggregate.status === "reported"
                ? `${barangayAggregate.reportingBarangays} of ${barangayAggregate.totalBarangays} barangays reporting`
                : barangayAggregate.status === "not-submitted"
                  ? `0 of ${barangayAggregate.totalBarangays} barangays reporting`
                  : "Omitted · COA table misaligned"}
            </Badge>
          </div>

          {barangayAggregate.status === "reported" &&
          barangayAggregate.incomePhp !== undefined &&
          barangayAggregate.expensesPhp !== undefined &&
          barangayAggregate.netResultPhp !== undefined &&
          barangayAggregate.assetsPhp !== undefined &&
          barangayAggregate.liabilitiesPhp !== undefined &&
          barangayAggregate.equityPhp !== undefined ? (
            <>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Combined totals for the {barangayAggregate.reportingBarangays}{" "}
                of {barangayAggregate.totalBarangays} Pagsanjan barangays that
                submitted financial statements to COA for {year}. Barangay
                accounts are separate from the municipal government’s own
                accounts above and should not be added together.
              </p>

              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Barangay performance
                  </h3>
                  <dl className="mt-2 divide-y divide-line border-t border-line text-sm">
                    <Amount
                      label={barangayAggregate.incomeLabel ?? "Income"}
                      value={barangayAggregate.incomePhp}
                    />
                    <Amount
                      label="Expenses"
                      value={barangayAggregate.expensesPhp}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-b-lg bg-primary-50 px-3 py-3 font-semibold text-primary-800">
                      <dt>
                        {barangayAggregate.incomeLabel === "Revenue"
                          ? barangayAggregate.netResultPhp < 0
                            ? "Reported deficit"
                            : "Reported surplus"
                          : "Net income"}
                      </dt>
                      <dd className="ml-auto tabular-nums">
                        {formatPesos(barangayAggregate.netResultPhp)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Barangay year-end position
                  </h3>
                  <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
                    <Amount
                      label="Assets"
                      value={barangayAggregate.assetsPhp}
                    />
                    <Amount
                      label="Liabilities"
                      value={barangayAggregate.liabilitiesPhp}
                    />
                    <Amount
                      label="Equity"
                      value={barangayAggregate.equityPhp}
                    />
                  </dl>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                {barangayAggregate.sourceUnit === "thousand pesos"
                  ? "COA gives barangay totals in thousands of pesos. Rounding can leave small differences."
                  : "COA gives 2012 barangay totals in exact pesos including centavos."}{" "}
                Individual per-barangay statements are not published in this COA
                summary table.
              </p>
            </>
          ) : (
            <p className="mt-3 rounded-lg border border-line bg-surface p-4 text-sm leading-relaxed text-graphite">
              {barangayAggregate.note}
            </p>
          )}

          <p className="mt-2">
            <a
              href={coaPdfUrl(
                year,
                barangayAggregate.volume,
                barangayAggregate.pdfPage,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              Open barangay financial profile in Volume{" "}
              {barangayAggregate.volume} (printed p.{" "}
              {barangayAggregate.printedPage}, PDF p.{" "}
              {barangayAggregate.pdfPage})
              <ExternalLink className="size-4 shrink-0" aria-hidden />
            </a>
          </p>
        </section>
      ) : null}
    </>
  );
}
