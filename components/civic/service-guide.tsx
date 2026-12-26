"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  HandHeart,
  HeartPulse,
  House,
  ReceiptText,
  RotateCcw,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { SourceLink } from "@/components/civic/contact-links";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { VerificationNotice } from "@/components/civic/verification-notice";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { getServiceBySlug, getServiceCategory } from "@/data/services";
import { serviceGuideNeeds } from "@/data/services/guide";
import { getSource } from "@/data/sources";
import { formatPesos } from "@/lib/format";
import type { GovernmentService } from "@/types/civic";

const categoryIcons: Record<string, LucideIcon> = {
  business: BriefcaseBusiness,
  "civil-registry": BadgeCheck,
  taxation: ReceiptText,
  health: HeartPulse,
  social: HandHeart,
  barangay: House,
};

function serviceFeeLabel(service: GovernmentService): string | null {
  if (service.verification.status !== "verified" || !service.fees?.length) {
    return null;
  }
  const amounts = service.fees
    .map((fee) => fee.amount)
    .filter((amount): amount is number => typeof amount === "number");
  if (amounts.length === service.fees.length) {
    const total = amounts.reduce((sum, value) => sum + value, 0);
    return total === 0 ? "No fee (per charter)" : formatPesos(total);
  }
  return "Assessed fee";
}

function MatchedServicePanel({
  service,
  categoryId,
  hasRefinement,
  onBack,
  onReset,
}: {
  service: GovernmentService;
  categoryId: string;
  hasRefinement: boolean;
  onBack: () => void;
  onReset: () => void;
}) {
  const Icon = categoryIcons[service.category] ?? ClipboardList;
  const category = getServiceCategory(service.category);
  const isVerified = service.verification.status === "verified";
  const feeLabel = serviceFeeLabel(service);
  const requirementCount =
    isVerified && service.requirements?.length
      ? service.requirements.length
      : 0;
  const source = service.verification.sourceId
    ? getSource(service.verification.sourceId)
    : undefined;
  const sourceUrl = service.verification.sourceUrl ?? source?.url;

  return (
    <div className="mt-4">
      <div className="border-y border-line py-5 sm:py-6">
        <div className="flex flex-wrap items-center gap-2">
          <Icon
            className="size-5 shrink-0 text-link sm:size-6"
            strokeWidth={1.8}
            aria-hidden
          />
          {category ? <Badge variant="primary">{category.name}</Badge> : null}
          <VerificationBadge verification={service.verification} />
        </div>

        <h3 className="mt-3 text-xl leading-snug tracking-tight text-ink sm:text-2xl">
          {service.title}
        </h3>
        <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-graphite sm:text-base">
          {service.description}
        </p>

        <dl className="mt-5 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
          {service.office ? (
            <div>
              <dt className="text-xs font-medium text-muted">
                Responsible office
              </dt>
              <dd className="mt-1 flex items-start gap-1.5 font-medium text-ink">
                <Building2
                  className="mt-0.5 size-4 shrink-0 text-link"
                  aria-hidden
                />
                <span>{service.office.name}</span>
              </dd>
            </div>
          ) : null}

          {feeLabel ? (
            <div>
              <dt className="text-xs font-medium text-muted">Fee</dt>
              <dd className="mt-1 flex items-start gap-1.5 font-medium text-ink tabular-nums">
                <Wallet
                  className="mt-0.5 size-4 shrink-0 text-muted"
                  aria-hidden
                />
                <span>{feeLabel}</span>
              </dd>
            </div>
          ) : null}

          {requirementCount > 0 ? (
            <div>
              <dt className="text-xs font-medium text-muted">Requirements</dt>
              <dd className="mt-1 font-medium text-ink tabular-nums">
                {requirementCount}{" "}
                {requirementCount === 1
                  ? "listed requirement"
                  : "listed requirements"}
              </dd>
            </div>
          ) : null}

          {service.lastChecked ? (
            <div>
              <dt className="text-xs font-medium text-muted">Last checked</dt>
              <dd className="mt-1 font-medium text-ink">
                {service.lastChecked}
              </dd>
            </div>
          ) : null}
        </dl>

        {!isVerified ? (
          <div className="mt-5">
            <VerificationNotice>
              Some details still need verification. Confirm requirements and
              fees with the responsible office.
            </VerificationNotice>
          </div>
        ) : null}

        <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-muted">
          {service.officialChannel?.note ??
            (isVerified
              ? "Review what to prepare, then apply or pay through the responsible office."
              : "Confirm requirements and fees with the responsible office before visiting.")}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ButtonLink href={`/services/${service.slug}`} variant="primary">
            Open full service guide
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </ButtonLink>
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            Change answer
          </Button>
          {hasRefinement ? (
            <Button variant="ghost" onClick={onReset}>
              <RotateCcw className="size-4 shrink-0" aria-hidden />
              Start over
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-xs text-muted sm:text-sm">
        {source && sourceUrl ? (
          <SourceLink href={sourceUrl}>
            {`${isVerified ? "Source" : "General reference"} · ${source.name}`}
          </SourceLink>
        ) : null}
        <Link
          href={`/services?category=${categoryId}#services`}
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
        >
          Browse {category?.name ?? "related services"}
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function ServiceGuide() {
  const [needId, setNeedId] = useState<string | null>(null);
  const [refinementId, setRefinementId] = useState<string | null>(null);

  const need = serviceGuideNeeds.find((item) => item.id === needId) ?? null;
  const refinement =
    need?.refinements?.find((item) => item.id === refinementId) ?? null;

  const resultSlugs = refinement?.services ?? need?.services ?? [];
  const results = resultSlugs
    .map((slug) => getServiceBySlug(slug))
    .filter((service): service is GovernmentService => service !== undefined);
  const showResult = need !== null && (need.services ?? refinement) !== null;

  const step = !need ? 1 : showResult ? 3 : 2;
  const stepLabel =
    step === 1
      ? "What do you need to do?"
      : step === 2
        ? (need?.refinementPrompt ?? "Which option fits your situation?")
        : results.length === 1
          ? "Your matching service guide"
          : "Matching service guides";

  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({
        behavior: "instant",
        block: "nearest",
      });
    }
    previousStep.current = step;
  }, [step]);

  function reset() {
    setNeedId(null);
    setRefinementId(null);
  }

  const ActiveIcon = need
    ? (categoryIcons[need.category] ?? ClipboardList)
    : ClipboardList;
  const activeCategory = need ? getServiceCategory(need.category) : undefined;

  return (
    <section
      aria-labelledby="service-guide-step-heading"
      className="min-w-0 [overflow-wrap:anywhere] [@media(scripting:none)]:hidden"
    >
      <h2
        id="service-guide-step-heading"
        ref={heading}
        tabIndex={-1}
        className="w-fit scroll-mt-24 text-xl tracking-tight text-ink focus-visible:outline-link sm:text-2xl"
      >
        {stepLabel}
      </h2>

      {step === 1 ? (
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Select the closest task. Some options ask one follow-up question.
        </p>
      ) : need ? (
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {step === 2 ? "Selected task: " : "Based on: "}
          <span className="font-medium text-ink">{need.label}</span>
          {refinement ? (
            <>
              {" "}
              · <span className="font-medium text-ink">{refinement.label}</span>
            </>
          ) : null}
        </p>
      ) : null}

      {step === 1 ? (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {serviceGuideNeeds.map((item) => {
            const Icon = categoryIcons[item.category] ?? ClipboardList;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setNeedId(item.id);
                    setRefinementId(null);
                  }}
                  className="group flex min-h-16 w-full items-start gap-3 py-4 text-left transition-colors hover:bg-primary-50/50 focus-visible:bg-primary-50/50 focus-visible:outline-offset-[-2px] active:bg-surface active:opacity-100 sm:items-center sm:gap-4 sm:px-3"
                >
                  <Icon
                    className="mt-0.5 size-5 shrink-0 text-link sm:mt-0 sm:size-6"
                    strokeWidth={1.8}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-base leading-snug font-semibold tracking-tight text-link group-hover:underline sm:text-lg">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-graphite">
                      {item.hint}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-1 size-5 shrink-0 text-link transition-transform group-hover:translate-x-0.5 sm:mt-0"
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {step === 2 && need?.refinements ? (
        <div>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {need.refinements.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setRefinementId(item.id)}
                  className="group flex min-h-16 w-full items-start gap-3 py-4 text-left transition-colors hover:bg-primary-50/50 focus-visible:bg-primary-50/50 focus-visible:outline-offset-[-2px] active:bg-surface active:opacity-100 sm:items-center sm:gap-4 sm:px-3"
                >
                  <ActiveIcon
                    className="mt-0.5 size-5 shrink-0 text-link sm:mt-0 sm:size-6"
                    strokeWidth={1.8}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-base leading-snug font-semibold tracking-tight text-link group-hover:underline sm:text-lg">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-graphite">
                      {item.hint}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-1 size-5 shrink-0 text-link transition-transform group-hover:translate-x-0.5 sm:mt-0"
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-sm">
            <button
              type="button"
              onClick={() => setNeedId(null)}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden />
              Back to all tasks
            </button>
            <Link
              href={`/services?category=${need.category}#services`}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-muted hover:text-link hover:underline"
            >
              Browse {activeCategory?.name ?? "related services"}
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}

      {showResult && need ? (
        <div aria-live="polite">
          {results.length === 1 ? (
            <MatchedServicePanel
              service={results[0]}
              categoryId={need.category}
              hasRefinement={Boolean(refinement)}
              onBack={() => (refinement ? setRefinementId(null) : reset())}
              onReset={reset}
            />
          ) : results.length > 1 ? (
            <div className="mt-4">
              <ul className="divide-y divide-line border-y border-line">
                {results.map((service) => {
                  const Icon = categoryIcons[service.category] ?? ClipboardList;
                  const category = getServiceCategory(service.category);
                  const feeLabel = serviceFeeLabel(service);
                  return (
                    <li key={service.id}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="group block py-4 transition-colors hover:bg-primary-50/50 focus-visible:bg-primary-50/50 sm:px-3 sm:py-5"
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <Icon
                            className="mt-0.5 size-5 shrink-0 text-link sm:size-6"
                            strokeWidth={1.8}
                            aria-hidden
                          />
                          <div className="flex min-w-0 grow flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display inline-flex items-center gap-1.5 text-base leading-snug font-semibold tracking-tight text-link group-hover:underline sm:text-lg">
                              {service.title}
                              <ArrowRight
                                className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                                aria-hidden
                              />
                            </h3>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {category ? (
                                <Badge variant="primary">{category.name}</Badge>
                              ) : null}
                              <VerificationBadge
                                verification={service.verification}
                              />
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-graphite sm:pl-10">
                          {service.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted sm:pl-10 sm:text-sm">
                          {service.office ? (
                            <span className="inline-flex items-center gap-1.5 text-ink">
                              <Building2
                                className="size-4 shrink-0 text-link"
                                aria-hidden
                              />
                              {service.office.name}
                            </span>
                          ) : null}
                          {feeLabel ? (
                            <span className="tabular-nums">{feeLabel}</span>
                          ) : null}
                          {service.lastChecked ? (
                            <span>Checked {service.lastChecked}</span>
                          ) : null}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-muted">
                {results.some(
                  (service) => service.verification.status === "pending",
                )
                  ? "Some details still need verification. Confirm requirements and fees with the responsible office."
                  : "Review what to prepare, then apply or pay through the responsible office."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <ButtonLink
                  href={`/services?category=${need.category}#services`}
                  variant="primary"
                >
                  Browse this category
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() => (refinement ? setRefinementId(null) : reset())}
                >
                  <ArrowLeft className="size-4 shrink-0" aria-hidden />
                  Change answer
                </Button>
                {refinement ? (
                  <Button variant="ghost" onClick={reset}>
                    <RotateCcw className="size-4 shrink-0" aria-hidden />
                    Start over
                  </Button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <VerificationNotice title="No matching service page yet">
                That guide path has no matching service page yet. Browse the
                Service Finder instead — the guides there always reflect the
                current dataset.
              </VerificationNotice>
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink
                  href={`/services?category=${need.category}#services`}
                  variant="primary"
                >
                  Browse this category
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() => (refinement ? setRefinementId(null) : reset())}
                >
                  <ArrowLeft className="size-4 shrink-0" aria-hidden />
                  Change answer
                </Button>
                {refinement ? (
                  <Button variant="ghost" onClick={reset}>
                    <RotateCcw className="size-4 shrink-0" aria-hidden />
                    Start over
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
