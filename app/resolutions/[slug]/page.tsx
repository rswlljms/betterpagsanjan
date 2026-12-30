import type { Metadata } from "next";
import { LegislativeDetail } from "@/components/civic/legislative-detail";
import { notFound } from "next/navigation";
import {
  getLegislativeBySlug,
  legislativeDocuments,
} from "@/data/legislative/documents";
import { canonical } from "@/lib/metadata";

interface ResolutionPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return legislativeDocuments
    .filter((doc) => doc.documentType === "resolution")
    .map((doc) => ({ slug: doc.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: ResolutionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegislativeBySlug(slug);
  if (!doc || doc.documentType !== "resolution") return {};
  return {
    ...canonical(`/resolutions/${doc.slug}`),
    title: doc.number ? `${doc.number} — ${doc.title}` : doc.title,
    description: doc.summary,
  };
}

export default async function ResolutionPage({ params }: ResolutionPageProps) {
  const { slug } = await params;
  const doc = getLegislativeBySlug(slug);
  if (!doc || doc.documentType !== "resolution") notFound();
  return <LegislativeDetail doc={doc} />;
}
