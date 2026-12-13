import type { Metadata } from "next";
import { ExternalLink, Megaphone } from "lucide-react";
import { AnnouncementFreshness } from "@/components/civic/announcement-freshness";
import { AnnouncementList } from "@/components/civic/announcement-list";
import { EmptyState } from "@/components/civic/empty-state";
import { Container } from "@/components/ui/container";
import {
  ANNOUNCEMENT_STALE_AFTER_DAYS,
  announcements,
  newestReviewedAt,
} from "@/data/announcements";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { formatMonthYear } from "@/lib/format";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/announcements"),
  title: "Announcements",
  description:
    "Reviewed summaries of announcements, advisories, and public notices for Pagsanjan, with links to their official sources.",
};

export default function AnnouncementsPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-2 py-5 sm:py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Announcements &amp; advisories
            </h1>
            <p className="mt-2 text-sm leading-relaxed sm:text-base">
              Local updates summarized by BetterPagsanjan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:flex-col lg:items-end">
            <a
              href={site.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
            >
              Official municipal news feed
              <ExternalLink className="size-4" aria-hidden />
            </a>
            {newestReviewedAt && (
              <p className="text-muted">
                Latest review{" "}
                <time dateTime={newestReviewedAt}>
                  {formatMonthYear(newestReviewedAt)}
                </time>
              </p>
            )}
          </div>
        </Container>
      </header>
      <Container className="pt-5 pb-12 sm:pt-8">
        {newestReviewedAt && (
          <AnnouncementFreshness
            reviewedAt={newestReviewedAt}
            staleAfterDays={ANNOUNCEMENT_STALE_AFTER_DAYS}
            officialUrl={site.officialWebsite}
          />
        )}
        {announcements.length ? (
          <AnnouncementList
            items={announcements.map((item) => ({
              ...item,
              publisher: getSource(item.sourceId)?.organization,
            }))}
          />
        ) : (
          <EmptyState
            icon={Megaphone}
            title="No announcements published yet"
            description="We only publish summaries with a date and an official source. Check the municipal news feed above for updates."
          />
        )}
      </Container>
    </div>
  );
}
