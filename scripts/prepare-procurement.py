"""Prepare an offline PhilGEPS extract for review. See README for input files."""

import csv
import json
import re
import sys
from datetime import date, datetime, timedelta
from decimal import Decimal
from pathlib import Path

ENTITY = "MUNICIPALITY OF PAGSANJAN, LAGUNA"
QUARTERS = {
    "2025 Q4": "2025_Oct-Dec.csv",
    "2026 Q1": "DATASETS_PHILGEPS_2026_JAN-MARCH.csv",
    "2026 Q2": "DATASETS_PHILGEPS_2026_APRIL-JUNE.csv",
    "2026 Q3": "DATASETS_PHILGEPS_2026_JULY-SEPTEMBER.csv",
}


def clean(value):
    if value is None or value.strip() in ("", "NULL"):
        return None
    return re.sub(r"&amp;", "&", " ".join(value.split()), flags=re.I)


def money(value):
    if not clean(value):
        return None
    amount = Decimal(value)
    rounded = round(amount, 2)
    # Some workbook exports include floating-point noise after the centavos.
    if amount < 0 or abs(amount - rounded) > Decimal("0.00001"):
        raise ValueError(f"Check amount {value}")
    return int(rounded) if rounded == int(rounded) else float(rounded)


def calendar_day(value):
    if "/" in value:
        return datetime.strptime(value, "%d/%m/%Y").date().isoformat()
    # Excel serial dates include a fraction of a day. Keep the source day.
    return (date(1899, 12, 30) + timedelta(days=int(Decimal(value)))).isoformat()


def reference(value):
    value = clean(value)
    if not value or value == "0":
        return None
    if not re.fullmatch("[1-9][0-9]*", value):
        raise ValueError(f"Check reference {value}")
    return value


def mirror_rows(folder):
    offset = 0
    seen = set()
    while True:
        page = json.loads((folder / f"{offset}.json").read_bytes())
        if page["partial"] or not page["rows"]:
            raise ValueError("Incomplete BetterGov extract")
        for entry in page["rows"]:
            row = entry["row"]
            index = entry["row_idx"]
            if (entry["truncated_cells"] or index in seen
                    or row["procuring_entity_name"] != ENTITY):
                raise ValueError(f"Check BetterGov row {index}")
            seen.add(index)
            yield index, row
        offset += len(page["rows"])
        if offset == page["num_rows_total"]:
            return


def quarter_rows(folder, quarter):
    with (folder / QUARTERS[quarter]).open(encoding="cp1252", errors="replace", newline="") as file:
        table = csv.DictReader(file, delimiter="\t" if quarter == "2025 Q4" else ",")
        for index, row in enumerate(table, 2):
            if row["Procuring Entity (PE)"].strip().upper() != ENTITY:
                continue
            if None in row or reference(row["Award Reference No."]):
                raise ValueError(f"Review new layout or award in {quarter}, row {index}")
            yield index, {
                "bid_reference_no": row["Bid Reference No."],
                "notice_title": row["Notice Title"],
                "classification": row["Classification"],
                "business_category": row.get("Procurement Category") or row["Business Category"],
                "procurement_mode": row["Procurement Mode"],
                "approved_budget": row["Approved Budget of the Contract"],
                "solicitation_no": row.get("Solicitation No."),
                "bid_published_date": row["Published Date"],
                # Q4's status-like values are under Item Budget. Do not remap them.
                "bid_notice_status": row["Bid Notice Status"],
            }


def prepare(groups):
    records = {}
    excluded = 0
    for quarter, rows in groups:
        for index, row in rows:
            bid = reference(row["bid_reference_no"])
            award = reference(row.get("award_reference_no"))
            if not bid and not award:
                excluded += 1
                continue
            key = f"bid-{bid}" if bid else f"award-{award}"
            fields = {
                "bidRef": bid,
                "title": clean(row["notice_title"]),
                "solicitation": clean(row["solicitation_no"]),
                "classification": clean(row["classification"]),
                "category": clean(row["business_category"]),
                "method": clean(row["procurement_mode"]),
                "approvedBudget": money(row["approved_budget"]),
                "sourceId": "philgeps" if quarter else "bettergov-philgeps",
                "quarter": quarter,
            }
            record = records.setdefault(key, {**fields, "publications": [], "awards": [], "sourceRows": []})
            if any(fields[k] != record[k] for k in fields):
                raise ValueError(f"Conflicting data for {key}")
            record["sourceRows"].append(index)
            if bid:
                publication = {
                    "publishedOn": calendar_day(row["bid_published_date"]),
                    "status": clean(row["bid_notice_status"]),
                }
                if publication not in record["publications"]:
                    record["publications"].append(publication)
            if award:
                details = {
                    "reference": award,
                    "title": clean(row["award_title"]),
                    "supplier": clean(row["awardee_organization_name"]),
                    "amount": money(row["contract_amount"]),
                    "awardedOn": calendar_day(row["award_date"]),
                    "publishedOn": calendar_day(row["award_published_date"]),
                    "status": clean(row["award_notice_status"]),
                }
                if details not in record["awards"]:
                    record["awards"].append(details)
    return excluded, list(records.values())


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    groups = [(None, mirror_rows(folder))]
    groups.extend((q, quarter_rows(folder, q)) for q in QUARTERS)
    excluded, records = prepare(groups)
    # One group per line keeps changes to this large snapshot reviewable.
    body = ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in records)
    print(f"{len(records)} groups. Excluded {excluded} rows without references.")
    (folder / "procurement.json").write_text("[\n" + body + "\n]\n", encoding="utf8")
