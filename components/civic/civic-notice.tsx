import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CivicNoticeLink {
  label: string;
  href: string;
  external?: boolean;
  prefetch?: boolean;
}

interface CivicNoticeProps {
  title: string;
  titleAs?: "h2" | "h3" | "p";
  titleId?: string;
  ariaLabel?: string;
  children: ReactNode;
  links?: CivicNoticeLink[];
  className?: string;
}

/**
 * Shared informational banner for BetterPagsanjan's independent-project and
 * official-channel notices (soft blue tint, ink heading, graphite copy, and
 * 44px inline action links).
 */
export function CivicNotice({
  title,
  titleAs = "h2",
  titleId,
  ariaLabel,
  children,
  links,
  className,
}: CivicNoticeProps) {
  const Heading = titleAs;

  return (
    <aside
      aria-label={!titleId ? (ariaLabel ?? title) : undefined}
      aria-labelledby={titleId}
      className={cn("rounded-xl bg-bp-info-banner-bg p-5 sm:p-6", className)}
    >
      <Heading
        id={titleId}
        className="font-display text-base font-semibold text-ink"
      >
        {title}
      </Heading>
      <div className="mt-1.5 max-w-[70ch] space-y-2 text-sm leading-relaxed text-graphite">
        {children}
      </div>
      {links && links.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          {links.map((link) =>
            link.external ? (
              <a
                key={`${link.href}-${link.label}`}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                {link.label}
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </a>
            ) : (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                prefetch={link.prefetch}
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline"
              >
                {link.label}
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            ),
          )}
        </div>
      ) : null}
    </aside>
  );
}
