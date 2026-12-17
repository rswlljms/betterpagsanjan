import { procurementRecords } from "@/data/procurement";
import type { ProcurementAward, ProcurementRecord } from "@/types/civic";

export type NoticeView = "bids" | "awards";

export interface Notice {
  record: ProcurementRecord;
  award?: ProcurementAward;
  reference: string;
  publishedOn: string;
  status: string;
  amount: number | null;
  searchText: string;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// A bid can have several awards. A standalone award has no corresponding bid.
const notices: Record<NoticeView, Notice[]> = { bids: [], awards: [] };
for (const record of procurementRecords) {
  const { bidRef, publications, awards } = record;
  const shared = [
    record.title,
    record.solicitation,
    bidRef,
    record.method,
    record.classification,
    record.category,
  ];
  const awardTerms = awards.map((item) =>
    [item.reference, item.title, item.supplier].join(" "),
  );
  if (bidRef) {
    // Order by the newest published entry. Keep both dates and statuses in details.
    const latest = publications.reduce((a, b) =>
      a.publishedOn > b.publishedOn ? a : b,
    );
    notices.bids.push({
      record,
      reference: bidRef,
      publishedOn: latest.publishedOn,
      status:
        publications.length > 1
          ? "Multiple entries"
          : (latest.status ?? "Unavailable"),
      amount: record.approvedBudget,
      searchText: normalize([...shared, ...awardTerms].join(" ")),
    });
  }
  awards.forEach((award, i) => {
    notices.awards.push({
      record,
      award,
      reference: award.reference,
      publishedOn: award.publishedOn,
      status: award.status,
      amount: award.amount,
      searchText: normalize([...shared, awardTerms[i]].join(" ")),
    });
  });
}

function options(rows: Notice[]) {
  return {
    count: rows.length,
    years: [...new Set(rows.map((row) => row.publishedOn.slice(0, 4)))]
      .sort()
      .reverse(),
    statuses: [...new Set(rows.map((row) => row.status))].sort(),
    types: [...new Set(rows.map((row) => row.record.classification))].sort(),
  };
}

export const noticeOptions = {
  bids: options(notices.bids),
  awards: options(notices.awards),
};

const noticePageSize = 12;

export function findNotices(params: URLSearchParams) {
  const view: NoticeView = params.get("view") === "awards" ? "awards" : "bids";
  const { types, statuses } = noticeOptions[view];
  const allowed = (param: string, values: string[]) => {
    const value = params.get(param);
    return value && values.includes(value) ? value : "";
  };
  // Keep the requested year even when that series has no publications for it.
  const requestedYear = params.get("year") ?? "";
  const year = /^\d{4}$/.test(requestedYear) ? requestedYear : "";
  const type = allowed("type", types);
  const status = allowed("status", statuses);
  const sort = allowed("sort", ["oldest", "amount"]);
  const query = (params.get("q") ?? "").slice(0, 150);
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);

  const matches = notices[view].filter((row) => {
    if (year && !row.publishedOn.startsWith(year)) return false;
    if (type && row.record.classification !== type) return false;
    if (status && row.status !== status) return false;
    return terms.every((term) => {
      if (!/^#?\d{6,}$/.test(term))
        return (
          row.searchText.includes(term) || term === row.publishedOn.slice(0, 4)
        );
      const ref = term.replace(/^#/, "");
      return (
        row.reference === ref ||
        row.record.bidRef === ref ||
        (!row.award &&
          row.record.awards.some((award) => award.reference === ref))
      );
    });
  });
  matches.sort((a, b) => {
    if (sort === "amount" && a.amount !== b.amount) {
      return (b.amount ?? -1) - (a.amount ?? -1);
    }
    const dateOrder = a.publishedOn.localeCompare(b.publishedOn);
    return (
      (sort === "oldest" ? dateOrder : -dateOrder) ||
      Number(b.reference) - Number(a.reference)
    );
  });

  const pages = Math.max(1, Math.ceil(matches.length / noticePageSize));
  const requested = Number(params.get("page"));
  const page =
    Number.isInteger(requested) && requested >= 1 && requested <= pages
      ? requested
      : 1;
  const start = (page - 1) * noticePageSize;
  return {
    view,
    query,
    year,
    status,
    type,
    sort,
    page,
    pages,
    start,
    count: matches.length,
    results: matches.slice(start, start + noticePageSize),
  };
}
