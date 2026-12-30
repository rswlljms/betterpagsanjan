"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FileBadge,
  HandHeart,
  HeartPulse,
  House,
  LockKeyhole,
  type LucideIcon,
  PhoneCall,
  ReceiptText,
  Search,
  Send,
  Store,
} from "lucide-react";
import { AskService } from "@/components/civic/ask-service";
import {
  phoneHref,
  PhoneLink,
  SourceLink,
} from "@/components/civic/contact-links";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  verifiedEmergencyContacts,
  nationalHotline,
} from "@/data/emergency/contacts";
import { getServiceBySlug } from "@/data/services";
import { serviceGuideNeeds } from "@/data/services/guide";
import {
  answerQuestion,
  businessPermits,
  guideAnswer,
  type AskAnswer,
} from "@/lib/ask-guide";
import type { SearchResultType } from "@/lib/search";
import { cn } from "@/lib/utils";

const typeBadgeVariant: Record<SearchResultType, BadgeVariant> = {
  service: "primary",
  office: "accent",
  official: "accent",
  barangay: "success",
  legislative: "primary",
  project: "warning",
  transparency: "neutral",
  location: "success",
  consultation: "accent",
  page: "neutral",
};

const typeLabel: Record<SearchResultType, string> = {
  service: "Service",
  office: "Office",
  official: "Public official",
  barangay: "Barangay",
  legislative: "Legislative",
  project: "Project",
  transparency: "Transparency",
  location: "Location",
  consultation: "Consultation",
  page: "Page",
};

const quickLinks = [
  { label: "Business permit", icon: Store, slug: null },
  { label: "Birth certificate", icon: FileBadge, slug: "birth-certificate" },
  {
    label: "Property tax · Amilyar",
    icon: ReceiptText,
    slug: "real-property-tax",
  },
  { label: "Barangay clearance", icon: House, slug: "barangay-clearance" },
];
const topics: Record<string, { icon: LucideIcon; label: string }> = {
  business: { icon: Store, label: "Business or building" },
  civil: { icon: FileBadge, label: "Certificates" },
  tax: { icon: ReceiptText, label: "Property tax" },
  health: { icon: HeartPulse, label: "Health services" },
  senior: { icon: HandHeart, label: "Senior citizen ID" },
  barangay: { icon: House, label: "Barangay clearance" },
};

const row =
  "group flex min-h-12 w-full items-center gap-3 py-2 text-left text-sm font-semibold text-link hover:bg-primary-50/50 focus-visible:outline-offset-[-2px]";
const action =
  "inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline";
const maxLength = 500;

function EmergencyNumbers({ compact }: { compact: boolean }) {
  return (
    <div>
      <h2
        tabIndex={-1}
        className="flex items-center gap-1.5 font-ui text-sm font-bold"
      >
        <PhoneCall className="size-4 shrink-0 text-red-700" aria-hidden />
        Emergency numbers first
      </h2>
      <div className="mt-2 rounded-lg border-2 border-red-700 bg-red-50 p-4 text-center">
        <p className="text-xs font-semibold tracking-wider text-red-800 uppercase">
          {nationalHotline.name}
        </p>
        <a
          href={phoneHref(nationalHotline.number)}
          className="mt-1 inline-flex min-h-11 items-center text-3xl font-bold tracking-tight text-red-800 underline-offset-4 hover:underline"
        >
          Call {nationalHotline.number}
        </a>
        <p className="mx-auto mt-1 text-xs leading-relaxed text-red-900">
          {nationalHotline.description} This chat cannot send help.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-3 text-xs text-muted">
          <SourceLink
            href={nationalHotline.sourceUrl}
          >{`DILG Unified ${nationalHotline.number}`}</SourceLink>
          <span>Checked {nationalHotline.lastChecked}</span>
        </div>
      </div>
      <ul
        className={
          compact
            ? "mt-2 space-y-2"
            : "mt-3 divide-y divide-line border-y border-line"
        }
      >
        {verifiedEmergencyContacts.map((contact) => (
          <li
            key={contact.id}
            className={compact ? "rounded-lg border border-line p-3" : "py-3"}
          >
            <p className="text-sm font-semibold text-ink">{contact.name}</p>
            <ul className="mt-1">
              {contact.numbers.map((number) => (
                <li
                  key={number.value}
                  className="flex flex-wrap items-center justify-between gap-x-3 text-sm"
                >
                  <span className="text-muted">{number.label ?? "Phone"}</span>
                  <PhoneLink number={number.value} />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
              <span>
                Verified
                {contact.lastChecked &&
                  ` · Last checked ${contact.lastChecked}`}
              </span>
              {contact.verification.sourceUrl && (
                <SourceLink href={contact.verification.sourceUrl}>
                  Source
                </SourceLink>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MatchingPages({
  answer: { emergency, matches, possible, outOfScope },
  compact,
}: {
  answer: Extract<AskAnswer, { kind: "pages" }>;
  compact: boolean;
}) {
  return (
    <div className="space-y-3 text-sm">
      {emergency && <EmergencyNumbers compact={compact} />}
      {matches.length ? (
        <>
          <h2 tabIndex={-1} className="text-xl">
            {emergency
              ? "Related pages"
              : outOfScope
                ? "This guide covers a different service"
                : possible
                  ? "Possible match from site search"
                  : "Matching pages"}
          </h2>
          {outOfScope && (
            <p>
              We couldn’t verify the procedure you requested. Confirm
              requirements and fees with the responsible office. The related
              guide below has a different scope.
            </p>
          )}
          <ul className="divide-y divide-line border-y border-line">
            {matches.map((record) => (
              <li key={record.id}>
                <Link
                  href={record.href}
                  prefetch={false}
                  className="group block py-3 hover:bg-primary-50/50 focus-visible:outline-offset-[-2px]"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <Badge variant={typeBadgeVariant[record.type]}>
                      {record.badge ?? typeLabel[record.type]}
                    </Badge>
                    {record.held ? (
                      <Badge variant="warning">
                        Possible match, unconfirmed
                      </Badge>
                    ) : (
                      record.verification && (
                        <VerificationBadge verification={record.verification} />
                      )
                    )}
                  </span>
                  <span className="mt-1 flex items-center gap-2 font-semibold text-link group-hover:underline">
                    {record.title}
                    <ArrowRight className="size-4 shrink-0" aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "mt-1 block text-sm text-graphite",
                      !outOfScope && "line-clamp-2",
                    )}
                  >
                    {record.description}
                  </span>
                  {record.type === "official" && record.meta && (
                    <span className="block text-sm text-muted">
                      {record.meta}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div>
          <h2 tabIndex={-1} className="text-xl">
            I couldn’t verify that from this site’s pages.
          </h2>
          <p className="mt-2 text-muted">
            Try a shorter phrase, such as the name of a service, office or
            barangay.
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-x-5">
        <Link href="/search" prefetch={false} className={action}>
          <Search className="size-4" aria-hidden /> Site search
        </Link>
        <Link href="/services/guide" prefetch={false} className={action}>
          Service guide
        </Link>
      </div>
    </div>
  );
}

function GuidedChoices({
  answer,
  choose,
  compact,
}: {
  answer: Extract<AskAnswer, { kind: "choices" | "topics" }>;
  choose: (answer: AskAnswer) => void;
  compact: boolean;
}) {
  const { section } = answer;
  return (
    <>
      <h2 tabIndex={-1} className="text-xl tracking-tight">
        {answer.kind === "choices"
          ? answer.prompt
          : section === "fees"
            ? "Which service do you need fees for?"
            : "What would you like to do?"}
      </h2>
      {answer.kind === "topics" ? (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {serviceGuideNeeds.map((need) => {
            const Icon = topics[need.id]?.icon ?? FileBadge;
            return (
              <li key={need.id}>
                <button
                  type="button"
                  className="flex h-full w-full flex-col items-start gap-1.5 rounded-lg border border-line p-3 text-left text-sm font-semibold text-link hover:bg-primary-50"
                  onClick={() => choose(guideAnswer(need, section))}
                >
                  <Icon className="size-5" aria-hidden />
                  {topics[need.id]?.label ?? need.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {answer.services.map((service) => (
            <li key={service.id}>
              <button
                type="button"
                className={cn(row, !compact && "min-h-14 sm:px-3 sm:text-base")}
                onClick={() => choose({ kind: "service", service, section })}
              >
                <span className="group-hover:underline">{service.title}</span>
                <ChevronRight
                  className="ml-auto size-4 shrink-0 text-muted"
                  aria-hidden
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

interface Turn {
  answer: AskAnswer;
  question?: string;
}

export function AskAssistant({
  compact = false,
  summariesEnabled,
}: {
  compact?: boolean;
  summariesEnabled: boolean;
}) {
  const prefix = compact ? "ask-widget" : "ask";
  const [history, setHistory] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const current = history.at(-1);
  const answer = current?.answer;
  const input = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const previousLength = useRef(0);

  useEffect(() => {
    if (previousLength.current === history.length) return;
    previousLength.current = history.length;
    if (result.current) {
      // Put the first guide, refinement or call link next in the tab order.
      result.current.querySelector("h2")?.focus({ preventScroll: true });
      if (compact) result.current.scrollTop = 0;
      else
        result.current.scrollIntoView({ behavior: "instant", block: "start" });
    } else {
      input.current?.focus({ preventScroll: true });
      if (!compact)
        input.current?.scrollIntoView({ behavior: "instant", block: "center" });
    }
  }, [compact, history.length]);

  function choose(next: AskAnswer, question?: string) {
    setConfirmClear(false);
    setHistory((turns) => [...turns, { answer: next, question }]);
  }

  function submit() {
    const question = draft.trim();
    if (!question) return;
    choose(answerQuestion(question, answer), question);
    setDraft("");
  }

  const form = (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn(
        compact && "shrink-0 px-5",
        compact && (answer ? "border-t border-line pt-3" : "pt-5"),
        !compact && answer && "mt-6",
      )}
    >
      <div
        className={cn(
          "mb-3 flex items-baseline justify-between gap-3",
          compact && answer && "sr-only",
        )}
      >
        <h2
          className={
            compact ? "text-[1.375rem] leading-tight" : "text-xl sm:text-2xl"
          }
        >
          <label htmlFor={`${prefix}-input`}>
            {answer ? "Ask another question" : "What do you need help finding?"}
          </label>
        </h2>
        {!compact && (
          <span
            aria-hidden
            className="shrink-0 text-xs text-muted tabular-nums"
          >
            {draft.length} / {maxLength}
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <input
          ref={input}
          id={`${prefix}-input`}
          aria-describedby={`${prefix}-privacy`}
          required
          type="text"
          enterKeyHint="send"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            answer ? "Ask another question…" : "Ask in English or Filipino…"
          }
          autoComplete="off"
          maxLength={maxLength}
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-3 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link"
        />
        <Button
          type="submit"
          aria-label="Send question"
          className={compact ? "size-12 shrink-0 p-0" : "min-h-12 px-4 sm:px-6"}
        >
          {!compact && <span className="hidden sm:inline">Send</span>}
          <Send className="size-[18px]" aria-hidden />
        </Button>
      </div>
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-2 text-muted",
          compact ? "text-xs" : "text-xs sm:text-sm",
        )}
      >
        <span id={`${prefix}-privacy`} className="flex items-center gap-1.5">
          <span className="sr-only">Up to {maxLength} characters. </span>
          <LockKeyhole className="size-3.5 shrink-0" aria-hidden />
          Leave out personal details.
        </span>
        <Link href="/privacy#ask-assistant" prefetch={false} className={action}>
          Privacy
        </Link>
      </div>
    </form>
  );

  return (
    <div
      className={cn(
        "min-w-0 [overflow-wrap:anywhere] [@media(scripting:none)]:hidden",
        compact && "flex min-h-0 flex-col",
        compact &&
          (answer && answer.kind !== "choices" ? "h-[526px]" : "h-[456px]"),
      )}
    >
      {!answer && form}
      {!answer ? (
        <div
          className={
            compact
              ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-3"
              : "mt-3"
          }
        >
          <h2
            className={
              compact ? "mb-2 font-ui text-sm text-muted" : "mb-3 text-xl"
            }
          >
            Common requests
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {quickLinks.map(({ label, icon: Icon, slug }) => {
              const service = slug ? getServiceBySlug(slug) : undefined;
              if (slug && !service) return null;
              return (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() =>
                      choose(
                        service
                          ? { kind: "service", service, section: "overview" }
                          : businessPermits(),
                      )
                    }
                    className={cn(
                      row,
                      !compact && "min-h-14 sm:px-3 sm:text-base",
                    )}
                  >
                    <Icon
                      className="size-5 shrink-0"
                      strokeWidth={1.8}
                      aria-hidden
                    />
                    <span className="group-hover:underline">{label}</span>
                    <ChevronRight
                      className="ml-auto size-4 shrink-0 text-muted"
                      aria-hidden
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div
          ref={result}
          aria-label="Current answer"
          role="region"
          className={cn(
            "min-w-0",
            compact &&
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4",
            !compact && "pb-1",
          )}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 text-sm">
            <button
              className={action}
              type="button"
              onClick={() => {
                setHistory((turns) => turns.slice(0, -1));
                setConfirmClear(false);
              }}
            >
              <ArrowLeft className="size-4" aria-hidden /> Back
            </button>
            <div className="flex flex-wrap items-center gap-x-3">
              {confirmClear && (
                <span role="status" className="text-xs">
                  Clear chat?
                </span>
              )}
              <button
                type="button"
                className={action}
                aria-expanded={confirmClear}
                onClick={() => setConfirmClear(!confirmClear)}
              >
                {confirmClear ? "Cancel" : "Clear chat"}
              </button>
              {confirmClear && (
                <button
                  type="button"
                  className="min-h-11 min-w-11 font-semibold text-red-800 hover:underline"
                  onClick={() => {
                    setHistory([]);
                    setDraft("");
                    setConfirmClear(false);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <div aria-live="polite" aria-relevant="additions text">
            <div key={history.length}>
              {current?.question &&
                !(answer.kind === "pages" && answer.emergency) && (
                  <p className="mb-2 ml-auto w-fit max-w-[90%] rounded-xl rounded-br-sm bg-primary-50 px-3 py-2 text-sm leading-relaxed text-ink">
                    <span className="sr-only">You asked </span>
                    {current.question}
                  </p>
                )}
              {answer.kind === "pages" ? (
                <MatchingPages answer={answer} compact={compact} />
              ) : answer.kind === "service" ? (
                <AskService
                  service={answer.service}
                  initialSection={answer.section}
                  summariesEnabled={summariesEnabled}
                />
              ) : (
                <GuidedChoices
                  answer={answer}
                  choose={choose}
                  compact={compact}
                />
              )}
            </div>
          </div>
        </div>
      )}
      {answer && form}
      <div
        className={cn(
          "flex shrink-0 flex-wrap items-center justify-between gap-x-2 bg-surface py-1 text-sm",
          compact ? "border-t border-line px-5" : "px-3 sm:px-4",
        )}
      >
        {answer?.kind === "pages" && answer.emergency ? (
          <Link
            href="/emergency"
            prefetch={false}
            className={cn(action, "text-red-800")}
          >
            <PhoneCall className="size-4" aria-hidden /> All hotlines
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => choose(answerQuestion("Emergency hotlines"))}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-red-800 hover:underline"
          >
            <PhoneCall className="size-4 shrink-0" aria-hidden />
            Emergency hotlines
          </button>
        )}
        {answer?.kind === "topics" ? (
          <Link href="/services" prefetch={false} className={action}>
            Service finder <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <button
            type="button"
            className={action}
            onClick={() => choose({ kind: "topics", section: "overview" })}
          >
            All services <ArrowRight className="size-4 shrink-0" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
