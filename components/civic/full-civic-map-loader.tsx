"use client";

import dynamic from "next/dynamic";
import type { FullCivicMapProps } from "@/components/civic/full-civic-map";

const FullCivicMap = dynamic(
  () =>
    import("@/components/civic/full-civic-map").then((mod) => mod.FullCivicMap),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="overflow-hidden rounded-xl border border-line bg-white"
      >
        <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="h-[400px] animate-pulse bg-surface sm:h-[460px] lg:h-[520px]" />
          <div className="space-y-3 border-t border-line p-5 sm:p-6 lg:border-l lg:border-t-0">
            <div className="h-6 w-36 animate-pulse rounded-full bg-surface" />
            <div className="h-7 w-4/5 animate-pulse rounded bg-surface" />
            <div className="h-4 w-full animate-pulse rounded bg-surface" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-surface" />
          </div>
        </div>
      </div>
    ),
  },
);

export function FullCivicMapLoader(props: FullCivicMapProps) {
  return <FullCivicMap {...props} />;
}
