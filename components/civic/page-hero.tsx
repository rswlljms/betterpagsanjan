import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional slot below the intro, e.g. a search input or filters. */
  children?: ReactNode;
  className?: string;
}

export function PageHero({
  title,
  description,
  children,
  className,
}: PageHeroProps) {
  return (
    <div className={cn("border-b border-line bg-surface", className)}>
      <Container className="py-6 sm:py-9">
        <h1 className="font-display text-[1.65rem] leading-tight font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-bp-graphite sm:text-base">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </Container>
    </div>
  );
}
