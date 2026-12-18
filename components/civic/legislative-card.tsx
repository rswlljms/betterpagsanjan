import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { formatLongDate } from "@/lib/format";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import type { LegislativeDocument } from "@/types/civic";

export function LegislativeCard({
  document,
}: {
  document: LegislativeDocument;
}) {
  if (document.documentType === "ordinance") {
    return (
      <article className="relative grid items-center gap-3 py-5 hover:bg-surface sm:px-3 md:grid-cols-[13rem_1fr_auto] md:gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted md:block">
          {document.date ? (
            <time dateTime={document.date} className="font-medium text-ink">
              <span className="sr-only">Approved </span>
              {formatLongDate(document.date)}
            </time>
          ) : (
            document.year
          )}
          <div className="md:mt-2">
            <VerificationBadge verification={document.verification} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted">
            {document.number}
          </p>
          <h3 className="mt-1 text-lg leading-snug font-semibold">
            <Link
              href={`/ordinances/${document.slug}`}
              className="text-link after:absolute after:inset-0 hover:underline"
            >
              {document.shortTitle ?? document.title}
            </Link>
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {document.topics?.map((topic) => (
              <Badge key={topic} className="capitalize">
                {topic}
              </Badge>
            ))}
          </div>
        </div>
        <div className="-ml-2 md:ml-0">
          {document.sourceUrl &&
            document.verification.status === "verified" && (
              <a
                href={document.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-link hover:bg-primary-50 hover:underline"
              >
                <FileText className="size-4" aria-hidden />
                Official PDF
                <span className="sr-only">
                  {" "}
                  for {document.number ?? document.title}
                </span>
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
        </div>
      </article>
    );
  }

  return (
    <Link
      href={`/resolutions/${document.slug}`}
      className="group flex h-full flex-col rounded-lg border border-line bg-white p-5 transition-colors hover:border-primary-300 hover:bg-primary-50/40"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {document.number ? (
          <Badge variant="primary">{document.number}</Badge>
        ) : null}
        {document.year ? (
          <Badge variant="outline">{document.year}</Badge>
        ) : null}
      </div>
      <h3 className="mt-3 font-semibold leading-snug text-ink">
        {document.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {document.summary}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
        {(document.topics ?? []).slice(0, 3).map((topic) => (
          <Badge key={topic} variant="neutral">
            {topic}
          </Badge>
        ))}
        <span className="ml-auto">
          <VerificationBadge verification={document.verification} />
        </span>
      </div>
    </Link>
  );
}
