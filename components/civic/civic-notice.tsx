import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CivicNoticeLink {
  label: string;
  href: string;
  download?: string;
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

function NoticeLink({
  label,
  href,
  download,
  external,
  prefetch,
}: CivicNoticeLink) {
  const className =
    "inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline @4xl:justify-between";
  const Icon = download ? Download : external ? ExternalLink : ArrowRight;
  const content = (
    <>
      {label}
      <Icon className="size-4 shrink-0" aria-hidden />
    </>
  );

  if (download) {
    return (
      <a href={href} download={download} className={className}>
        {content}
      </a>
    );
  }
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} prefetch={prefetch} className={className}>
      {content}
    </Link>
  );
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
      className={cn(
        "@container rounded-xl bg-bp-info-banner-bg p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center @4xl:justify-between @4xl:gap-12">
        <div className="min-w-0">
          <Heading
            id={titleId}
            className="font-display text-base font-semibold text-ink"
          >
            {title}
          </Heading>
          <div className="mt-1.5 max-w-[70ch] space-y-2 text-sm leading-relaxed text-graphite">
            {children}
          </div>
        </div>
        {links && links.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm @4xl:grid @4xl:w-80 @4xl:shrink-0 @4xl:gap-0 @4xl:divide-y @4xl:divide-line">
            {links.map((link) => (
              <NoticeLink key={`${link.href}-${link.label}`} {...link} />
            ))}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
