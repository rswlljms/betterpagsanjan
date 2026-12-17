import {
  bidNoticeUrl,
  mirrorRowUrl,
  procurementRecords,
  procurementSnapshot,
} from "@/data/procurement";
import { independence, site } from "@/data/site";
import { getSource } from "@/data/sources";

export const dynamic = "force-static";

/** Each bid contains its awards. Standalone awards have a null bidRef. */
export function GET() {
  return Response.json(
    {
      project: site.name,
      disclaimer: independence.short,
      ...procurementSnapshot,
      sources: [getSource("philgeps"), getSource("bettergov-philgeps")],
      count: procurementRecords.length,
      bidCount: procurementRecords.filter((record) => record.bidRef).length,
      awardCount: procurementRecords.reduce(
        (n, record) => n + record.awards.length,
        0,
      ),
      data: procurementRecords.map((record) => ({
        ...record,
        noticeUrl: record.bidRef ? bidNoticeUrl(record.bidRef) : null,
        lastChecked: procurementSnapshot.lastChecked,
        verification: {
          status: "pending",
          sourceId: record.sourceId,
          sourceUrl: record.quarter
            ? getSource(record.sourceId)?.url
            : mirrorRowUrl(record.sourceRows[0]),
          note: "Checked against the export. Confirm the individual notice with PhilGEPS.",
        },
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
