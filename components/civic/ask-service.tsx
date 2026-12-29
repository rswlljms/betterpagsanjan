import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Landmark,
  Languages,
  Loader2,
} from "lucide-react";
import { SourceLink } from "@/components/civic/contact-links";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Button } from "@/components/ui/button";
import { CivicSelect } from "@/components/ui/filter-select";
import { getSource } from "@/data/sources";
import { canSummarize, type AskSection } from "@/lib/ask";
import { formatPesos } from "@/lib/format";
import type { GovernmentService } from "@/types/civic";

const sections = {
  requirements: "Requirements",
  steps: "Steps",
  fees: "Fees",
} as const;

function GeminiSummary({
  serviceId,
  section,
  language,
  onLanguageChange,
}: {
  serviceId: string;
  section: AskSection;
  language: string;
  onLanguageChange: (language: string) => void;
}) {
  const [pending, setPending] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const summary = useRef<HTMLDivElement>(null);

  // Changing guides, opening emergency help or clearing the chat unmounts this request.
  useEffect(() => () => request.current?.abort(), []);

  // A longer reply can extend below the widget's fixed question field.
  // Keep the reader's place if they've started typing or moved elsewhere.
  useEffect(() => {
    if ((!reply && !error) || document.activeElement !== document.body) return;
    const panel = summary.current;
    if (!panel) return;
    const { top } = panel.getBoundingClientRect();
    if (top >= 0 && top < window.innerHeight) {
      panel.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [reply, error]);

  async function summarize() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, section, language }),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(30_000),
        ]),
      });
      if (response.status === 429) {
        setError("Too many requests. Try again in a minute or use the guide.");
        return;
      }
      const data = response.ok ? await response.json() : null;
      if (
        data?.mode !== "ai" ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error("Summary unavailable");
      }
      setReply(data.reply.trim());
    } catch {
      if (!controller.signal.aborted) {
        setError(
          "The summary is unavailable. You can still use the guide and its source.",
        );
      }
    } finally {
      request.current = null;
      setPending(false);
    }
  }

  return (
    <div ref={summary} className="mt-3 @container text-sm">
      {reply ? (
        <div
          role="status"
          className="rounded-lg bg-surface p-3 leading-relaxed"
        >
          <strong className="mb-1 block text-ink">
            Gemini AI summary · Check the source
          </strong>
          <p lang={language} className="whitespace-pre-wrap">
            {reply}
          </p>
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs leading-relaxed text-muted">
            Ask reuses recent summaries. For a new one, Gemini receives the
            guide title, public {section === "overview" ? "overview" : section}{" "}
            and your language choice.
          </p>
          <div className="grid max-w-sm gap-2 @xs:grid-cols-[3fr_4fr]">
            <CivicSelect
              aria-label="Summary language"
              icon={Languages}
              className="h-full w-full open:border-link open:bg-primary-50"
              value={language}
              disabled={pending}
              onChange={(event) => onLanguageChange(event.target.value)}
            >
              <option value="en">English</option>
              <option value="fil" lang="fil">
                Filipino
              </option>
            </CivicSelect>
            <Button
              variant="secondary"
              size="sm"
              className="border-link bg-primary-50 px-2 text-link hover:border-primary-800 hover:bg-primary-100"
              disabled={pending}
              onClick={summarize}
            >
              {pending && (
                <Loader2
                  className="size-4 motion-safe:animate-spin"
                  aria-hidden
                />
              )}
              {pending ? "Summarizing…" : "Summarize with Gemini"}
            </Button>
          </div>
          <p
            role="status"
            className={pending ? "sr-only" : "mt-1 text-muted empty:hidden"}
          >
            {pending ? "Preparing an optional AI summary…" : error}
          </p>
        </>
      )}
    </div>
  );
}

export function AskService({
  service,
  initialSection,
  summariesEnabled,
}: {
  service: GovernmentService;
  initialSection: AskSection;
  summariesEnabled: boolean;
}) {
  const [section, setSection] = useState<AskSection>(initialSection);
  const [language, setLanguage] = useState("en");
  const { verification } = service;
  const verified = verification.status === "verified";
  const source = verification.sourceId && getSource(verification.sourceId);
  const url = verification.sourceUrl || (source && source.url);
  const href = `/services/${service.slug}`;
  const List = section === "steps" ? "ol" : "ul";

  return (
    <div className="text-sm leading-relaxed">
      <h2
        tabIndex={-1}
        className="text-xl tracking-tight focus-visible:outline-offset-[-2px] focus-visible:outline-link"
      >
        <Link
          href={href}
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-1.5 text-link hover:underline"
        >
          {service.title}
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      </h2>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <VerificationBadge verification={verification} />
        {!verification.verifiedAt && service.lastChecked && (
          <span>Checked {service.lastChecked}</span>
        )}
      </div>
      {service.office && (
        <p className="mt-2 flex items-start gap-2 text-graphite">
          <Landmark className="mt-1 size-4 shrink-0" aria-hidden />
          {service.office.name}
        </p>
      )}
      {!verified && (
        <div className="mt-3 text-graphite">
          <p>
            We couldn’t verify the requirements or fees. Confirm them with the
            responsible office.
          </p>
          {service.category === "barangay" && (
            <Link
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
              href="/barangays"
              prefetch={false}
            >
              Find your barangay <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      )}
      {source && url && (
        <div className="my-2 rounded-lg bg-bp-info-banner-bg px-3 text-sm">
          <SourceLink href={url}>
            {`${verified ? "Source" : "General reference"} · ${source.name}`}
          </SourceLink>
        </div>
      )}
      {verified && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-2 border-y border-line">
            {(Object.keys(sections) as (keyof typeof sections)[]).map((id) => {
              if (!service[id]?.length) return null;
              const expanded = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline aria-expanded:underline aria-expanded:underline-offset-4"
                  aria-expanded={expanded}
                  onClick={() => setSection(expanded ? "overview" : id)}
                >
                  {sections[id]}
                  <ChevronDown
                    className={
                      expanded
                        ? "size-4 bp-disclosure-chevron rotate-180"
                        : "size-4 bp-disclosure-chevron"
                    }
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>
          {section !== "overview" && service[section]?.length ? (
            <div className="border-b border-line pt-3">
              <h3 className="sr-only">{sections[section]}</h3>
              <List
                className={
                  section === "steps"
                    ? "list-decimal space-y-2 pl-5"
                    : "list-disc space-y-2 pl-5"
                }
              >
                {service[section].map((item, index) => (
                  <li key={index}>
                    {typeof item === "string" ? (
                      item
                    ) : (
                      <>
                        {item.description}
                        {item.amount != null && (
                          <strong> · {formatPesos(item.amount)}</strong>
                        )}
                        {item.note && (
                          <span className="block text-muted">{item.note}</span>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </List>
              <Link
                href={`${href}#${section}`}
                prefetch={false}
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
              >
                View {sections[section].toLowerCase()} in the guide{" "}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          ) : null}
          {summariesEnabled && canSummarize(service, section) && (
            <GeminiSummary
              key={section}
              serviceId={service.id}
              section={section}
              language={language}
              onLanguageChange={setLanguage}
            />
          )}
        </>
      )}
    </div>
  );
}
