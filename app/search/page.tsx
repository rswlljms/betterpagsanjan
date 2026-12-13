import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/civic/page-hero";
import { SiteSearch } from "@/components/civic/site-search";
import { Container } from "@/components/ui/container";
import { CardGridSkeleton } from "@/components/ui/page-skeleton";
import { searchIndex } from "@/lib/search";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/search"),
  title: "Search",
  description:
    "Search Pagsanjan services, government offices, barangays, and civic information.",
};

export default function SearchPage() {
  return (
    <>
      <PageHero
        eyebrow="Search"
        title="Search BetterPagsanjan"
        description="Find services, offices, barangays and public records."
      />
      <Container className="py-6 sm:py-8">
        <Suspense fallback={<CardGridSkeleton />}>
          <SiteSearch records={searchIndex} />
        </Suspense>
      </Container>
    </>
  );
}
