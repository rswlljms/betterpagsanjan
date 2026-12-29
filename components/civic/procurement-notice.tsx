import { ChevronDown, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  bidNoticeUrl,
  mirrorRowUrl,
  procurementSnapshot,
} from "@/data/procurement";
import { getSource } from "@/data/sources";
import { formatLongDate, formatPesos } from "@/lib/format";
import type { Notice } from "@/lib/procurement";
import type { ProcurementAward, ProcurementRecord } from "@/types/civic";

function amount(value: number | null) {
  return value === null ? "Unavailable" : formatPesos(value);
}

function AwardDetails({
  award,
  record,
  showAmount,
}: {
  award: ProcurementAward;
  record: ProcurementRecord;
  showAmount: boolean;
}) {
  const beforeBid = record.publications.some(
    (entry) => award.awardedOn < entry.publishedOn,
  );
  return (
    <div className="space-y-1 border-l-2 border-primary-300 pl-4">
      <h3 className="text-sm font-semibold text-ink">
        Award #{award.reference} · {award.status}
      </h3>
      {award.title !== record.title ? <p>{award.title}</p> : null}
      {showAmount ? (
        <>
          <p className="font-medium">{award.supplier}</p>
          <p>
            Contract amount ·{" "}
            <strong className="tabular-nums">{amount(award.amount)}</strong>
          </p>
        </>
      ) : null}
      <p className="text-xs leading-relaxed text-muted">
        Awarded {formatLongDate(award.awardedOn)} · Published{" "}
        {formatLongDate(award.publishedOn)}
      </p>
      {beforeBid || award.publishedOn < award.awardedOn ? (
        <p className="font-medium text-amber-900">
          {beforeBid
            ? "The listed award date precedes the bid publication."
            : "The award notice was published before the listed award date."}{" "}
          Check these dates with PhilGEPS.
        </p>
      ) : null}
    </div>
  );
}

export function ProcurementNotice({
  notice,
  single,
}: {
  notice: Notice;
  single: boolean;
}) {
  const { record, award, status, reference, publishedOn } = notice;
  const cancelledAward =
    !award && record.awards.some((item) => item.status === "Cancelled");
  const hasConflict = record.publications.length > 1;
  const warning =
    cancelledAward ||
    status === "Cancelled" ||
    status === "Failed" ||
    status === "Multiple entries";
  const awards = award ? [award] : record.awards;

  return (
    <details open={single || undefined} className="group open:bg-surface">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-1 py-4 hover:bg-surface focus-visible:-outline-offset-2 md:grid-cols-[8.5rem_minmax(0,1fr)_9rem_8.5rem_auto] md:gap-4 md:px-3 md:py-5 [&::-webkit-details-marker]:hidden">
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-relaxed text-muted sm:text-sm md:flex-col">
          <time dateTime={publishedOn}>{formatLongDate(publishedOn)}</time>
          <span className="font-medium tabular-nums text-ink">
            {award ? "Award" : "Bid"} #{reference}
          </span>
        </span>
        <span className="col-span-2 row-start-2 min-w-0 space-y-1 [overflow-wrap:anywhere] md:col-span-1 md:col-start-2 md:row-start-1">
          <span className="block text-[15px] leading-snug font-semibold text-link group-hover:underline sm:text-base">
            {record.title}
          </span>
          <span className="block text-xs leading-relaxed text-muted sm:text-sm">
            {award ? award.supplier : record.category}
          </span>
        </span>
        <span className="text-sm font-semibold tabular-nums md:text-right">
          <span className="mr-1 font-normal text-muted md:sr-only">
            {award ? "Contract amount" : "Approved budget"}{" "}
          </span>
          {amount(notice.amount)}
        </span>
        <span className="col-start-2 row-start-1 text-right md:col-start-4">
          <Badge
            variant={
              warning ? "warning" : status === "Awarded" ? "primary" : "neutral"
            }
          >
            {status}
          </Badge>
          {cancelledAward ? (
            <span className="mt-1 block text-xs font-medium text-amber-900">
              Award cancelled
            </span>
          ) : null}
        </span>
        <span className="flex min-h-6 items-center justify-end gap-1 text-xs font-medium text-link">
          <span className="md:sr-only">Details</span>
          <ChevronDown
            className="size-4 bp-disclosure-chevron group-open:rotate-180"
            aria-hidden
          />
        </span>
      </summary>

      <div className="border-t border-line px-4 pt-4 pb-2 text-sm leading-relaxed text-graphite [overflow-wrap:anywhere] sm:px-6">
        <div className="grid gap-5 md:grid-cols-2 md:gap-8">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-ink">
              {record.bidRef
                ? `Bid #${record.bidRef}`
                : "Bid reference unavailable"}
            </h3>
            {record.solicitation ? (
              <p>Solicitation · {record.solicitation}</p>
            ) : null}
            <p>
              {record.classification} · {record.category}
            </p>
            <p>{record.method}</p>
            <p>
              Approved budget ·{" "}
              <strong className="tabular-nums">
                {amount(record.approvedBudget)}
              </strong>
            </p>
            {record.approvedBudget === 0 ? (
              <p className="text-muted">
                The export lists zero. Check the original notice for the budget.
              </p>
            ) : null}
            {hasConflict ? (
              <p className="font-medium text-amber-900">
                The export lists two different dates and statuses for this bid.
              </p>
            ) : null}
            {record.publications.map((entry) => (
              <p
                key={`${entry.publishedOn}-${entry.status}`}
                className="text-muted"
              >
                Published {formatLongDate(entry.publishedOn)} ·{" "}
                {entry.status ?? "Status unavailable"}
              </p>
            ))}
          </div>
          <div className="space-y-4">
            {awards.length ? (
              awards.map((item) => (
                <AwardDetails
                  key={item.reference}
                  award={item}
                  record={record}
                  showAmount={!award}
                />
              ))
            ) : (
              <p className="text-muted">
                {status === "Awarded"
                  ? "The bid is marked Awarded, but the export gives no award reference, supplier or contract amount."
                  : "No award reference is linked to this bid in the archive."}
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 border-t border-line py-1">
          {record.bidRef ? (
            <a
              href={bidNoticeUrl(record.bidRef)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline"
            >
              PhilGEPS bid notice{" "}
              <ExternalLink className="size-4 shrink-0" aria-hidden />
            </a>
          ) : null}
          {record.quarter ? (
            <a
              href={getSource(record.sourceId)?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-link hover:underline"
            >
              PhilGEPS 1.5 · {record.quarter} · CSV row{" "}
              {record.sourceRows.join(", ")}
              <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            </a>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
              <span>
                BetterGov.PH source{" "}
                {record.sourceRows.length === 1 ? "row" : "rows"}
              </span>
              {record.sourceRows.map((index) => (
                <a
                  key={index}
                  href={mirrorRowUrl(index)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-medium text-link underline hover:text-primary-800"
                >
                  <span className="sr-only">View BetterGov.PH source row </span>
                  {index}
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                </a>
              ))}
            </div>
          )}
          <span className="text-xs text-muted">
            Checked {procurementSnapshot.lastChecked}
          </span>
        </div>
      </div>
    </details>
  );
}
