import type { Metadata } from "next";
import { Suspense } from "react";
import { Compass } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/civic/page-hero";
import { ServiceFinder } from "@/components/civic/service-finder";
import { Container } from "@/components/ui/container";
import { CardGridSkeleton } from "@/components/ui/page-skeleton";
import { serviceCategories, services } from "@/data/services";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/services"),
  title: "Services",
  description:
    "Find Pagsanjan government services — permits, certificates, taxes, and assistance — explained in plain language, with pointers to the responsible offices.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Service Finder"
        title="Government services"
        description="Find the right office and what to prepare. Apply and pay through official channels."
      />
      <Container className="py-4 sm:py-6">
        <Link
          href="/services/guide"
          className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline"
        >
          <Compass className="size-5" aria-hidden /> Help me choose a service
        </Link>
        <h2 className="sr-only">All services</h2>
        <Suspense fallback={<CardGridSkeleton />}>
          <ServiceFinder services={services} categories={serviceCategories} />
        </Suspense>
      </Container>
    </>
  );
}
