import type { Metadata } from "next";
import { ServiceGuide } from "@/components/civic/service-guide";
import { PageHero } from "@/components/civic/page-hero";
import { Container } from "@/components/ui/container";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/services/guide"),
  title: "Which service do I need?",
  description:
    "Choose what you need to find the right Pagsanjan service. No account, nothing stored.",
};

export default function ServiceGuidePage() {
  return (
    <>
      <PageHero
        eyebrow="Service Guide"
        title="Which service do I need?"
        description="Choose a task to see the relevant guide. Your answers stay on this page."
      />
      <Container className="py-10 sm:py-12">
        <ServiceGuide />
      </Container>
    </>
  );
}
