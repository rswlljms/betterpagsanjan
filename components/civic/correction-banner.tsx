import Link from "next/link";
import { FileCheck2, MessageSquarePlus, ShieldCheck } from "lucide-react";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getSuggestionHref, type CorrectionTarget } from "@/lib/corrections";
import { cn } from "@/lib/utils";

interface CorrectionLinkProps extends CorrectionTarget {
  label?: string;
  variant?: "gold" | "amber" | "inline";
  className?: string;
}

/**
 * Wired on-site correction link (AGENTS.md §61). Opens `/suggest` pre-filled
 * with the current page and topic so residents never need a GitHub account.
 */
export function CorrectionLink({
  subject,
  path,
  kind,
  label = "Suggest a correction",
  variant = "inline",
  className,
}: CorrectionLinkProps) {
  const href = getSuggestionHref({ subject, path, kind });

  if (variant === "gold") {
    return (
      <Link
        href={href}
        prefetch={false}
        className={cn(
          buttonStyles({
            size: "sm",
            className:
              "border-transparent bg-gold text-bp-ink hover:bg-[#ffdf83]",
          }),
          className,
        )}
      >
        <MessageSquarePlus className="size-4 shrink-0" aria-hidden />
        <span>{label}</span>
      </Link>
    );
  }

  if (variant === "amber") {
    return (
      <Link
        href={href}
        prefetch={false}
        className={cn(
          buttonStyles({
            variant: "secondary",
            size: "sm",
            className:
              "border-amber-800/30 bg-white text-amber-950 hover:border-amber-800/50 hover:bg-amber-100",
          }),
          className,
        )}
      >
        <MessageSquarePlus className="size-4 shrink-0" aria-hidden />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline",
        className,
      )}
    >
      <MessageSquarePlus className="size-3.5 shrink-0" aria-hidden />
      <span>{label}</span>
    </Link>
  );
}

interface CorrectionBannerProps extends CorrectionTarget {
  heading?: string;
  description?: string;
  className?: string;
}

/**
 * Full-width feedback band placed above the footer on civic pages so residents
 * can flag outdated details or share verifiable official documents.
 */
export function CorrectionBanner({
  subject,
  path,
  kind,
  heading = "Help keep Pagsanjan information useful.",
  description = "Check the linked source and its date. Tell us if something on this page needs correcting or can be verified from an official document.",
  className,
}: CorrectionBannerProps) {
  return (
    <section
      aria-label="Suggest a correction"
      className={cn(
        "border-t border-line bg-surface py-8 sm:py-10 print:hidden",
        className,
      )}
    >
      <Container>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-[58ch]">
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {heading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-graphite">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            <CorrectionLink
              subject={subject}
              path={path}
              kind={kind}
              variant="gold"
            />
            <ButtonLink href="/sources" variant="secondary" size="sm">
              <FileCheck2 className="size-4 shrink-0 text-link" aria-hidden />
              Browse source records
            </ButtonLink>
            <ButtonLink
              href="/about#verification-heading"
              variant="secondary"
              size="sm"
            >
              <ShieldCheck className="size-4 shrink-0 text-link" aria-hidden />
              Coverage &amp; limitations
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
