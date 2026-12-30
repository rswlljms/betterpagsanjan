import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { LegislativeFinder } from "@/components/civic/legislative-finder";
import { Container } from "@/components/ui/container";
import { DirectoryFallback } from "@/components/civic/directory-fallback";
import {
  getLegislativeTopics,
  getLegislativeYears,
  getOrdinances,
  getResolutions,
} from "@/data/legislative/documents";
import { site } from "@/data/site";
import type { LegislativeDocumentType } from "@/types/civic";

export function LegislativeIndex({
  documentType,
}: {
  documentType: LegislativeDocumentType;
}) {
  const { title, documents } =
    documentType === "ordinance"
      ? { title: "Ordinances", documents: getOrdinances() }
      : { title: "Resolutions", documents: getResolutions() };
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-2 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 max-w-[64ch] text-sm leading-relaxed sm:text-base">
              Browse selected {documentType}s from Pagsanjan’s Sangguniang
              Bayan. Open a record for the full title, authors and official
              document.
            </p>
          </div>
          <a
            href={`${site.legislativePortal}/${documentType}s`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-link bg-white px-4 text-sm font-semibold text-link hover:bg-primary-50"
          >
            Full municipal archive{" "}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </Container>
      </header>
      <Container className="pt-6 pb-12">
        <h2 className="sr-only">{title} index</h2>
        <Suspense
          fallback={
            <DirectoryFallback
              links={documents.map((doc) => ({
                href: "/" + documentType + "s/" + doc.slug,
                label: [doc.number, doc.shortTitle ?? doc.title]
                  .filter(Boolean)
                  .join(" · "),
              }))}
            />
          }
        >
          <LegislativeFinder
            documents={documents}
            years={getLegislativeYears(documents)}
            topics={getLegislativeTopics(documents)}
            documentType={documentType}
          />
        </Suspense>
      </Container>
    </div>
  );
}
