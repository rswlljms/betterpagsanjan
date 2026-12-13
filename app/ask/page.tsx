import type { Metadata } from "next";
import { AskAssistant } from "@/components/civic/ask-assistant";
import { PageHero } from "@/components/civic/page-hero";
import { Container } from "@/components/ui/container";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/ask"),
  title: "Ask BetterPagsanjan",
  description:
    "Chat with Ask BetterPagsanjan about permits, offices, barangays, and civic information. See matching pages and check their sources.",
};

export default function AskPage() {
  return (
    <>
      <PageHero
        eyebrow="Assistant"
        title="Ask BetterPagsanjan"
        description="Chat about permits, offices, barangays, and civic information. Check the linked sources before acting on an AI summary."
      />
      <Container className="py-10 sm:py-12">
        <AskAssistant />
      </Container>
    </>
  );
}
