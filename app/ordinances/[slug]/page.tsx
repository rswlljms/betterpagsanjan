import type { Metadata } from "next";
import { LegislativeDetail } from "@/components/civic/legislative-detail";
import { notFound } from "next/navigation";
import {
  getLegislativeBySlug,
  legislativeDocuments,
} from "@/data/legislative/documents";
import { canonical } from "@/lib/metadata";

interface OrdinancePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return legislativeDocuments
    .filter((doc) => doc.documentType === "ordinance")
    .map((doc) => ({ slug: doc.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: OrdinancePageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegislativeBySlug(slug);
  if (!doc || doc.documentType !== "ordinance") return {};
  return {
    ...canonical(`/ordinances/${doc.slug}`),
    title: doc.number ? `${doc.number} — ${doc.title}` : doc.title,
    description: doc.summary,
  };
}

export default async function OrdinancePage({ params }: OrdinancePageProps) {
  const { slug } = await params;
  const doc = getLegislativeBySlug(slug);
  if (!doc || doc.documentType !== "ordinance") notFound();
  return <LegislativeDetail doc={doc} />;
}
