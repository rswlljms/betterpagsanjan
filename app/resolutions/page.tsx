import type { Metadata } from "next";
import { LegislativeIndex } from "@/components/civic/legislative-index";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/resolutions"),
  title: "Resolutions",
  description:
    "Searchable public index of Pagsanjan municipal resolutions — numbers, dates, topics, and official sources.",
};

export default function ResolutionsPage() {
  return <LegislativeIndex documentType="resolution" />;
}
