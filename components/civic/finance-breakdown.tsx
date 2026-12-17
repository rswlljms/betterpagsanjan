import { formatPesos } from "@/lib/format";
import type { MunicipalFinance } from "@/types/civic";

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

export function FinanceBreakdown({ profile }: { profile: MunicipalFinance }) {
  const { separateStatements, adjustments, netResultPhp } = profile;
  const result =
    profile.incomeLabel === "Revenue"
      ? netResultPhp < 0
        ? "Reported deficit"
        : "Reported surplus"
      : "Reported net income";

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
      <p className="mt-4 text-sm leading-relaxed text-muted">
        {profile.sourceUnit === "thousand pesos"
          ? "COA gives amounts in thousands of pesos. We show them in pesos and keep COA’s totals, so rounding can leave small differences."
          : "These amounts include the centavos printed in the COA report."}{" "}
        Reporting formats vary across years. These figures describe the
        municipal government’s accounts, separate from barangay finances and
        budget approvals.
      </p>
    </>
  );
}
