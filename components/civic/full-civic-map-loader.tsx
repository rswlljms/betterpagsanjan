"use client";

import dynamic from "next/dynamic";
import type { CivicLocation } from "@/types/civic";

const FullCivicMap = dynamic(
  () =>
    import("@/components/civic/full-civic-map").then((mod) => mod.FullCivicMap),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="h-[480px] w-full animate-pulse rounded-xl border border-line bg-surface lg:h-[520px]"
      />
    ),
  },
);

export function FullCivicMapLoader({
  locations,
}: {
  locations: CivicLocation[];
}) {
  return <FullCivicMap locations={locations} />;
}
