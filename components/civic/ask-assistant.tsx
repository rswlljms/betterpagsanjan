"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  Loader2,
  PhoneCall,
  Search,
  SearchX,
  Send,
  TriangleAlert,
} from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import {
  verifiedEmergencyContacts,
  nationalHotline,
} from "@/data/emergency/contacts";
import {
  emergencyMatches,
  searchIndex,
  searchRecordsRanked,
  type SearchRecord,
  type SearchResultType,
} from "@/lib/search";
import { isEmergencyQuery } from "@/lib/ask";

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
  "How do I get a business permit?",
  "What do I need for a barangay clearance?",
  "Where can I pay real property tax?",
  "I need a birth certificate",
  "Emergency hotlines",
];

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

export function AskAssistant({ idPrefix = "ask" }: { idPrefix?: string }) {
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
  }
  const latestReply = useRef<HTMLDivElement>(null);
  const awaitingReply = messages.some((message) => message.pending);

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

  return (
    <div className="max-w-3xl [overflow-wrap:anywhere]">
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversation with Ask BetterPagsanjan"
        className="space-y-4"
      >
        {/* Greeting — capabilities and limits up front. */}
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

        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-bp-ink px-4 py-2.5 text-sm leading-relaxed text-white">
                {message.text}
              </p>
            </div>
          ) : (
            <div
              ref={latestReply}
              key={message.id}
              className="flex gap-3 scroll-mt-24"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bp-ink text-white">
                <Bot className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-line bg-white p-4 shadow-bp-sm-4">
                {message.pending ? (
                  <p
                    className="flex items-center gap-1.5 text-sm text-muted"
                    aria-label="Finding pages to answer"
                  >
                    Finding pages…
                  </p>
                ) : (
                  <>
                    {message.reply ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                        <strong className="mb-1 block text-link">
                          AI summary · Check against sources
                        </strong>
                        {message.reply}
                      </p>
                    ) : null}
                    {message.showEmergency ? (
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                          <PhoneCall
                            className="size-4 shrink-0 text-red-700"
                            aria-hidden
                          />
                          Emergency numbers first
                        </p>
                        <div className="mt-2 rounded-lg border-2 border-red-700 bg-red-50 p-4 text-center">
                          <p className="text-xs font-semibold uppercase tracking-wider text-red-800">
                            National emergency hotline
                          </p>
                          <a
                            href={`tel:${nationalHotline.number}`}
                            className="mt-1 inline-flex min-h-11 items-center text-3xl font-bold tracking-tight text-red-800 underline-offset-4 hover:underline"
                          >
                            Call {nationalHotline.number}
                          </a>
                          <p className="mx-auto mt-1 text-xs leading-relaxed text-red-900">
                            {nationalHotline.description}
                          </p>
                        </div>
                        <ul className="mt-2 list-none space-y-2">
                          {verifiedEmergencyContacts.map((contact) => (
                            <li
                              key={contact.id}
                              className="rounded-lg border border-line p-3"
                            >
                              <p className="text-sm font-semibold text-ink">
                                {contact.name}
                              </p>
                              <ul className="mt-1 list-none space-y-0.5">
                                {contact.numbers.map((number) => (
                                  <li
                                    key={number.value}
                                    className="flex flex-wrap items-center justify-between gap-x-3 text-sm"
                                  >
                                    <span className="text-muted">
                                      {number.label ?? "Phone"}
                                    </span>
                                    <a
                                      href={`tel:${number.value.replace(/[^0-9+]/g, "")}`}
                                      className="inline-flex min-h-11 items-center font-semibold text-link underline hover:text-primary-800"
                                    >
                                      {number.value}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                              <p className="text-xs text-muted">
                                Verified · Last checked {contact.lastChecked}{" "}
                                {contact.verification.sourceUrl && (
                                  <a
                                    href={contact.verification.sourceUrl}
                                    className="inline-flex min-h-11 items-center text-link underline hover:text-primary-800"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Source
                                  </a>
                                )}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {message.matches.length > 0 ? (
                      <div>
                        <p className="text-sm font-bold text-ink">
                          {message.showEmergency
                            ? "Related pages"
                            : "Matching pages"}
                        </p>
                        <ul className="mt-2 list-none space-y-2">
                          {message.matches.map((record) => (
                            <li key={record.id}>
                              <Link
                                href={record.href}
                                className="group flex flex-col items-start gap-2.5 rounded-xl border border-line p-3 transition-colors hover:border-bp-stone"
                              >
                                <Badge
                                  variant={typeBadgeVariant[record.type]}
                                  className="mt-0.5 shrink-0"
                                >
                                  {record.badge ?? typeLabel[record.type]}
                                </Badge>
                                <span className="min-w-0">
                                  <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                                    {record.title}
                                    <ArrowRight
                                      className="size-3.5 shrink-0 text-bp-stone transition-transform group-hover:translate-x-0.5"
                                      aria-hidden
                                    />
                                  </span>
                                  <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-bp-graphite">
                                    {record.description}
                                  </span>
                                  {record.verification?.status ===
                                    "pending" && (
                                    <span className="text-xs text-amber-900">
                                      Verification pending
                                    </span>
                                  )}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-xs text-muted">
                          <Link
                            href={`/search?q=${encodeURIComponent(message.text)}`}
                            className="inline-flex items-center gap-1 font-medium text-primary-700 hover:underline"
                          >
                            <Search className="size-3.5" aria-hidden />
                            See everything in Search
                          </Link>{" "}
                          · Verify official details with the responsible office.
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <SearchX
                          className="mt-0.5 size-4 shrink-0 text-muted"
                          aria-hidden
                        />
                        <div className="text-sm leading-relaxed">
                          <p className="font-semibold text-ink">
                            I couldn’t verify that from this site’s pages.
                          </p>
                          <p className="mt-1 text-bp-graphite">
                            I only answer from what’s published on
                            BetterPagsanjan. Try fewer words — like the name of
                            a service, office, or barangay.
                          </p>
                          <p className="mt-2 flex flex-wrap gap-2">
                            <Link
                              href={`/search?q=${encodeURIComponent(message.text)}`}
                              className="font-medium text-primary-700 hover:underline"
                            >
                              Try in Search
                            </Link>
                            <Link
                              href="/services"
                              className="font-medium text-primary-700 hover:underline"
                            >
                              Browse services
                            </Link>
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ),
        )}
      </div>

      {messages.length === 0 ? (
        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">Try asking</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => send(question)}
                className="min-h-11 rounded-full border border-line bg-white px-3 py-1.5 text-left text-sm text-bp-graphite hover:border-bp-stone hover:text-bp-ink"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-end gap-3">
          {confirmClear ? (
            <>
              <span className="text-xs text-muted">Clear conversation?</span>
              <button
                type="button"
                onClick={clearChat}
                className="min-h-11 text-sm font-semibold text-red-800 hover:underline"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-11 text-sm font-medium text-muted hover:text-ink"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-11 text-sm font-medium text-muted hover:text-ink"
            >
              Clear chat
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className="mt-3 flex gap-2"
      >
        <label htmlFor={`${idPrefix}-input`} className="sr-only">
          Message Ask BetterPagsanjan
        </label>
        <input
          id={`${idPrefix}-input`}
          name="message"
          type="text"
          enterKeyHint="send"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a question…"
          autoComplete="off"
          maxLength={500}
          className="min-h-11 min-w-0 flex-1 rounded-full border border-slate-500 bg-white px-4 text-base text-ink placeholder:text-bp-stone"
        />
        <button
          type="submit"
          disabled={awaitingReply && !isEmergencyQuery(draft)}
          aria-label={awaitingReply ? "Finding pages…" : "Send message"}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bp-ink text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {awaitingReply && !isEmergencyQuery(draft) ? (
            <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
          ) : (
            <Send className="size-4" aria-hidden />
          )}
        </button>
      </form>
      <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          Do not enter personal info — questions may go to Google Gemini for AI
          summaries. Check linked sources; if AI is unavailable, you’ll still
          see matching pages. In a life-threatening emergency, call 911 first.{" "}
          <Link
            href="/privacy"
            className="font-medium text-link underline underline-offset-2 hover:text-primary-800"
          >
            Privacy notice
          </Link>
        </span>
      </p>
    </div>
  );
}
