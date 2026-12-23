"use client";

import { useEffect, useRef, useState } from "react";

interface FooterWordmarkProps {
  word: string;
}

/**
 * Full-width Avenir Bold wordmark grounding the BetterPagsanjan footer.
 * Renders immediately visible for SSR/no-JS and performs one gentle clip-path
 * rise on first viewport entry when reduced motion is not requested.
 */
export function FooterWordmark({ word }: FooterWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState<"visible" | "pending">("visible");

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    setReveal("pending");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReveal("visible");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -32px 0px", threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="bp-footer-wordmark-band relative overflow-hidden pt-8 pb-6 select-none sm:pt-12 sm:pb-8"
    >
      <div className="bp-footer-wordmark-wash pointer-events-none absolute inset-x-0 bottom-0 h-full opacity-90" />

      <div
        data-reveal={reveal}
        className="bp-footer-wordmark-reveal relative mx-auto max-w-[1280px] px-4 text-center sm:px-6 lg:px-8"
      >
        <p className="bp-footer-wordmark-text whitespace-nowrap">{word}</p>
      </div>
    </div>
  );
}
