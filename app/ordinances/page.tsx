import type { Metadata } from "next";
import { LegislativeIndex } from "@/components/civic/legislative-index";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/ordinances"),
  title: "Ordinances",
  description:
    "Searchable public index of Pagsanjan municipal ordinances — numbers, dates, topics, and official sources.",
};

export default function OrdinancesPage() {
  return <LegislativeIndex documentType="ordinance" />;
}
