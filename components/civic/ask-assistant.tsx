"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  FileText,
  House,
  Loader2,
  PhoneCall,
  ReceiptText,
  Search,
  SearchX,
  Send,
  TriangleAlert,
} from "lucide-react";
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
import {
  emergencyMatches,
  searchIndex,
  searchRecords,
  searchRecordsRanked,
  type SearchRecord,
  type SearchResultType,
} from "@/lib/search";
import { isEmergencyQuery } from "@/lib/ask";
import { cn } from "@/lib/utils";

const typeBadgeVariant: Record<SearchResultType, BadgeVariant> = {
  service: "primary",
  office: "accent",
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
  barangay: "Barangay",
  legislative: "Legislative",
  project: "Project",
  transparency: "Transparency",
  location: "Location",
  consultation: "Consultation",
  page: "Page",
};

const suggestedQuestions = [
  { text: "How do I get a business permit?", icon: BriefcaseBusiness },
  { text: "What do I need for a barangay clearance?", icon: House },
  { text: "Where can I pay real property tax?", icon: ReceiptText },
  { text: "I need a birth certificate", icon: FileText },
  { text: "Emergency hotlines", icon: PhoneCall },
];

const maxLength = 500;

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  showEmergency: boolean;
  matches: SearchRecord[];
  reply?: string | null;
  pending?: boolean;
}

interface AskResponse {
  emergency: boolean;
  matches: SearchRecord[];
  reply: string | null;
}

function EmergencyNumbers({ compact }: { compact: boolean }) {
  return (
    <div>
      <h2 className="flex items-center gap-1.5 font-ui text-sm font-bold">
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
          {nationalHotline.description}
        </p>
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

function Answer({
  message,
  compact,
}: {
  message: ChatMessage;
  compact: boolean;
}) {
  // Site search accepts weaker matches than Ask. Surface a single result
  // as a separate suggestion without treating it as a source for the AI.
  const matches = useMemo(() => {
    if (
      compact ||
      message.pending ||
      message.matches.length ||
      message.reply ||
      message.showEmergency
    ) {
      return message.matches;
    }
    const results = searchRecords(searchIndex, message.text);
    return results.length === 1 ? results : message.matches;
  }, [compact, message]);

  if (message.pending) {
    return <p className="text-sm text-muted">Finding pages…</p>;
  }

  const searchHref = `/search?q=${encodeURIComponent(message.text)}`;
  return (
    <>
      {message.showEmergency ? (
        <EmergencyNumbers compact={compact} />
      ) : message.reply ? (
        <p
          className={cn(
            "whitespace-pre-wrap text-sm leading-relaxed text-ink",
            !compact &&
              "rounded-xl bg-bp-info-banner-bg p-4 sm:p-5 sm:text-base",
          )}
        >
          <strong className="mb-1 block text-link">
            AI summary · Check against sources
          </strong>
          {message.reply}
        </p>
      ) : null}
      {matches.length > 0 ? (
        <div>
          <h2
            className={
              compact ? "font-ui text-sm font-bold" : "text-xl tracking-tight"
            }
          >
            {message.showEmergency
              ? "Related pages"
              : message.matches.length
                ? "Matching pages"
                : "Possible match from site search"}
          </h2>
          <ul
            className={
              compact
                ? "mt-2 space-y-2"
                : "mt-3 divide-y divide-line border-y border-line"
            }
          >
            {matches.map((record) => (
              <li key={record.id}>
                <Link
                  href={record.href}
                  className={cn(
                    "group flex flex-col items-start gap-2 transition-colors",
                    compact
                      ? "rounded-xl border border-line p-3 hover:border-bp-stone"
                      : "py-4 hover:bg-primary-50/50 sm:px-3",
                  )}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <Badge variant={typeBadgeVariant[record.type]}>
                      {record.badge ?? typeLabel[record.type]}
                    </Badge>
                    {record.verification &&
                      (!compact ||
                        record.verification.status === "pending") && (
                        <VerificationBadge verification={record.verification} />
                      )}
                  </span>
                  <span className="w-full min-w-0">
                    <span
                      className={cn(
                        "flex items-center gap-1.5 font-semibold group-hover:underline",
                        compact
                          ? "text-sm text-ink"
                          : "font-display text-base leading-snug text-link sm:text-lg",
                      )}
                    >
                      {record.title}
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </span>
                    <span
                      className={cn(
                        "mt-1 line-clamp-2 leading-relaxed text-graphite",
                        compact ? "text-xs" : "text-sm",
                      )}
                    >
                      {record.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-muted">
            <Link
              prefetch={false}
              href={searchHref}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              <Search className="size-3.5" aria-hidden />
              See everything in Search
            </Link>
            <span>Verify official details with the responsible office.</span>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2">
          <SearchX className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-ink">
              I couldn’t verify that from this site’s pages.
            </p>
            <p className="mt-1 text-bp-graphite">
              I only answer from what’s published on BetterPagsanjan. Try fewer
              words — like the name of a service, office, or barangay.
            </p>
            <p className="mt-2 flex flex-wrap gap-2">
              <Link
                prefetch={false}
                href={searchHref}
                className="inline-flex min-h-11 items-center font-medium text-link hover:underline"
              >
                Try in Search
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center font-medium text-link hover:underline"
              >
                Browse services
              </Link>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export function AskAssistant({ compact = false }: { compact?: boolean }) {
  const idPrefix = compact ? "ask-widget" : "ask";
  const input = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const nextId = useRef(1);
  const pendingRequest = useRef<AbortController | null>(null);
  useEffect(() => () => pendingRequest.current?.abort(), []);
  function clearChat() {
    pendingRequest.current?.abort();
    pendingRequest.current = null;
    setDraft("");
    setConfirmClear(false);
    setMessages([]);
    // The input moves up when the conversation is removed.
    requestAnimationFrame(() => {
      input.current?.focus({ preventScroll: true });
      input.current?.scrollIntoView({ behavior: "instant", block: "center" });
    });
  }
  const latestQuestion = useRef<HTMLParagraphElement>(null);
  const latestReply = useRef<HTMLDivElement>(null);
  const waiting =
    messages.some((message) => message.pending) && !isEmergencyQuery(draft);
  const started = messages.length > 0;

  // Put the first result or call link next in the tab order on submission.
  // A late response must not take focus from a new draft.
  useEffect(() => {
    if (!compact) latestQuestion.current?.focus({ preventScroll: true });
  }, [compact, messages.length]);

  useEffect(() => {
    if (messages.length)
      latestReply.current?.scrollIntoView({
        behavior: "instant",
        block: messages.at(-1)?.showEmergency ? "start" : "nearest",
      });
  }, [messages]);

  async function send(raw: string) {
    const text = raw.trim();
    const urgent = isEmergencyQuery(text);
    if (!text || (!urgent && pendingRequest.current !== null)) return;
    const userId = nextId.current++;
    const assistantId = nextId.current++;
    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        role: "user",
        text,
        showEmergency: false,
        matches: [],
      },
      {
        id: assistantId,
        role: "assistant",
        text,
        showEmergency: urgent,
        matches: urgent ? emergencyMatches(text) : [],
        reply: null,
        pending: !urgent,
      },
    ]);
    setDraft("");
    setConfirmClear(false);
    if (urgent) return;

    const fallback = (): ChatMessage => ({
      id: assistantId,
      role: "assistant",
      text,
      showEmergency: false,
      matches: searchRecordsRanked(searchIndex, text, 4, 30),
      reply: null,
      pending: false,
    });

    const controller = new AbortController();
    pendingRequest.current = controller;
    const timer = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Ask API ${response.status}`);
      const data = (await response.json()) as AskResponse;
      if (pendingRequest.current !== controller) return;
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                pending: false,
                showEmergency: data.emergency,
                matches: data.matches ?? [],
                reply: data.reply ?? null,
              }
            : message,
        ),
      );
    } catch {
      if (pendingRequest.current !== controller) return;
      // Model unavailable, over quota, or offline — the deterministic
      // reply covers it so users never see an error.
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId ? fallback() : message,
        ),
      );
    } finally {
      clearTimeout(timer);
      if (pendingRequest.current === controller) pendingRequest.current = null;
    }
  }

  const suggestions = !started && (
    <div className={compact ? "mt-4" : "mt-7"}>
      {compact ? (
        <p className="text-sm font-semibold text-ink">Try asking</p>
      ) : (
        <h2 className="text-xl tracking-tight">Suggested questions</h2>
      )}
      <div
        className={
          compact
            ? "mt-2 flex flex-wrap gap-2"
            : "mt-3 divide-y divide-line border-y border-line"
        }
      >
        {suggestedQuestions.map(({ text, icon: Icon }) => (
          <button
            key={text}
            type="button"
            onClick={() => send(text)}
            className={
              compact
                ? "min-h-11 rounded-full border border-line bg-white px-3 py-1.5 text-left text-sm text-bp-graphite hover:border-bp-stone hover:text-bp-ink"
                : "group flex min-h-14 w-full items-center gap-3 py-3 text-left text-sm font-semibold text-link hover:bg-primary-50/50 sm:px-3 sm:text-base"
            }
          >
            {!compact && (
              <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />
            )}
            <span className="group-hover:underline">{text}</span>
            {!compact && (
              <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden />
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-w-0 [overflow-wrap:anywhere] [@media(scripting:none)]:hidden">
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversation with Ask BetterPagsanjan"
        className="space-y-4"
      >
        {/* Greeting — capabilities and limits up front. */}
        {compact && (
          <div className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bp-ink text-white">
              <Bot className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-line bg-white p-4 shadow-bp-sm-4">
              <p className="text-sm leading-relaxed text-ink">
                What do you need help finding?
              </p>
            </div>
          </div>
        )}

        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <p
                ref={latestQuestion}
                tabIndex={compact ? undefined : -1}
                className={cn(
                  "max-w-[85%] px-4 py-2.5 text-sm leading-relaxed text-white focus-visible:outline-link",
                  compact
                    ? "rounded-2xl rounded-br-sm bg-bp-ink"
                    : "rounded-xl rounded-br-sm bg-link sm:text-base",
                )}
              >
                <span className="sr-only">You asked </span>
                {message.text}
              </p>
            </div>
          ) : (
            <div
              ref={latestReply}
              key={message.id}
              className={cn("flex gap-3", !compact && "scroll-mt-16")}
            >
              {compact && (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bp-ink text-white">
                  <Bot className="size-4" aria-hidden />
                </span>
              )}
              <div
                className={cn(
                  "min-w-0 flex-1",
                  compact
                    ? "space-y-3 rounded-2xl rounded-tl-sm border border-line bg-white p-4 shadow-bp-sm-4"
                    : "space-y-5",
                )}
              >
                <Answer message={message} compact={compact} />
              </div>
            </div>
          ),
        )}
      </div>

      {compact && suggestions}
      {started && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-x-3">
          {confirmClear && (
            <span role="status" className="text-xs text-muted">
              Clear conversation?
            </span>
          )}
          <button
            type="button"
            aria-expanded={confirmClear}
            onClick={() => setConfirmClear(!confirmClear)}
            className="min-h-11 px-1 text-sm font-medium text-muted hover:text-ink"
          >
            {confirmClear ? "Cancel" : "Clear chat"}
          </button>
          {confirmClear && (
            <button
              type="button"
              onClick={clearChat}
              className="min-h-11 min-w-11 text-sm font-semibold text-red-800 hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className={compact || started ? "mt-3" : undefined}
      >
        {compact ? (
          <label htmlFor={`${idPrefix}-input`} className="sr-only">
            Message Ask BetterPagsanjan
          </label>
        ) : (
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="text-xl tracking-tight sm:text-2xl">
              <label htmlFor={`${idPrefix}-input`}>
                {started
                  ? "Ask another question"
                  : "What do you need help finding?"}
              </label>
            </h2>
            <span
              aria-hidden
              className="shrink-0 text-xs text-muted tabular-nums"
            >
              {draft.length} / {maxLength}
            </span>
          </div>
        )}
        <div className={cn("flex gap-2", !compact && "sm:gap-3")}>
          <input
            ref={input}
            id={`${idPrefix}-input`}
            aria-describedby={`${idPrefix}-privacy`}
            required
            type="text"
            enterKeyHint="send"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask a question…"
            autoComplete="off"
            maxLength={maxLength}
            className={cn(
              "min-w-0 flex-1 border border-slate-500 bg-white px-4 text-base text-ink placeholder:text-muted hover:border-link focus-visible:outline-link",
              compact ? "min-h-11 rounded-full" : "min-h-12 rounded-lg",
            )}
          />
          <Button
            type="submit"
            disabled={waiting}
            aria-label={waiting ? "Finding pages…" : "Send message"}
            className={
              compact
                ? "size-11 shrink-0 rounded-full bg-bp-ink p-0 hover:bg-bp-ink hover:opacity-90"
                : "min-h-12 px-4 sm:px-6"
            }
          >
            {!compact && "Send"}
            {waiting ? (
              <Loader2
                className="size-4 motion-safe:animate-spin"
                aria-hidden
              />
            ) : (
              <Send className="size-4" aria-hidden />
            )}
          </Button>
        </div>
      </form>
      <p
        id={`${idPrefix}-privacy`}
        className={cn(
          "mt-2 flex items-start gap-1.5 leading-relaxed text-muted",
          compact ? "text-xs" : "text-sm",
        )}
      >
        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          <span className="sr-only">Up to {maxLength} characters. </span>
          <strong className="font-semibold">
            Leave out personal details.
          </strong>{" "}
          Questions may go to Google Gemini for AI summaries.
          {compact && (
            <>
              {" "}
              Check linked sources. Matching pages remain available without AI.
              In a life-threatening emergency, call {
                nationalHotline.number
              }{" "}
              first.{" "}
              <Link
                href="/privacy#ask-assistant"
                className="inline-flex min-h-11 items-center font-medium text-link underline hover:text-primary-800"
              >
                Privacy notice
              </Link>
            </>
          )}
        </span>
      </p>
      {!compact && suggestions}
    </div>
  );
}
