"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
  TriangleAlert,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  CORRECTION_KINDS,
  CORRECTION_LIMITS,
  validateCorrectionSubmission,
  type CorrectionKind,
} from "@/lib/corrections";
import { cn } from "@/lib/utils";

export type InitialFormStatus =
  "idle" | "submitted" | "invalid" | "rate_limited" | "unavailable" | "error";

interface SuggestionFormProps {
  initialKind: CorrectionKind;
  initialSubject: string;
  initialPath: string;
  initialStatus: InitialFormStatus;
  initialReference?: string;
  initialField?: string;
  deliveryEnabled: boolean;
  contactEmail?: string;
}

const INPUT_CLASS =
  "mt-1.5 block min-h-11 w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted/80 transition-colors hover:border-link focus-visible:outline-link sm:[@media(pointer:fine)]:text-sm";

function messageForInitialStatus(
  status: InitialFormStatus,
  field?: string,
): string | null {
  switch (status) {
    case "invalid":
      if (field === "subject") {
        return "Enter the page or topic name (at least 2 characters).";
      }
      if (field === "pagePath") {
        return "Page path must start with / (for example, /services/barangay-clearance).";
      }
      if (field === "sourceUrl") {
        return "Enter a valid source link starting with https:// or http://.";
      }
      if (field === "details") {
        return "Describe what needs updating or verifying (10 to 2,000 characters).";
      }
      return "Check the highlighted fields and try submitting again.";
    case "rate_limited":
      return "Too many submissions from this connection. Please wait a few minutes and try again.";
    case "unavailable":
      return "Online form delivery is not enabled on this deployment yet.";
    case "error":
      return "Could not deliver your suggestion right now. Please try again in a moment.";
    default:
      return null;
  }
}

export function SuggestionForm({
  initialKind,
  initialSubject,
  initialPath,
  initialStatus,
  initialReference,
  initialField,
  deliveryEnabled,
  contactEmail,
}: SuggestionFormProps) {
  const [kind, setKind] = useState<CorrectionKind>(initialKind);
  const [subject, setSubject] = useState(initialSubject);
  const [pagePath, setPagePath] = useState(initialPath);
  const [details, setDetails] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(initialStatus === "submitted");
  const [reference, setReference] = useState<string | undefined>(
    initialReference,
  );
  const [errorField, setErrorField] = useState<string | undefined>(
    initialStatus === "invalid" ? initialField : undefined,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    messageForInitialStatus(initialStatus, initialField),
  );

  const statusRef = useRef<HTMLDivElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const pagePathRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLTextAreaElement>(null);
  const sourceUrlRef = useRef<HTMLInputElement>(null);

  function focusField(field: string) {
    if (field === "subject") subjectRef.current?.focus();
    else if (field === "pagePath") pagePathRef.current?.focus();
    else if (field === "details") detailsRef.current?.focus();
    else if (field === "sourceUrl") sourceUrlRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const payload = {
      kind,
      subject,
      pagePath,
      details,
      sourceName,
      sourceUrl,
      website,
    };

    const validation = validateCorrectionSubmission(payload);
    if (!validation.ok) {
      setErrorField(validation.field);
      setErrorMessage(validation.error);
      focusField(validation.field);
      return;
    }

    setSubmitting(true);
    setErrorField(undefined);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/corrections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        reference?: string;
        field?: string;
        error?: string;
      } | null;

      if (!response.ok || !body?.ok) {
        setErrorField(body?.field);
        setErrorMessage(
          body?.error ??
            "Could not deliver your suggestion right now. Please try again in a moment.",
        );
        if (body?.field) focusField(body.field);
        return;
      }

      setReference(body.reference);
      setSubmitted(true);
      setDetails("");
      setSourceName("");
      setSourceUrl("");
      setWebsite("");
      requestAnimationFrame(() => statusRef.current?.focus());
    } catch {
      setErrorMessage(
        "Network error while sending your suggestion. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="rounded-xl border border-green-300 bg-green-50 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 size-6 shrink-0 text-green-800"
            aria-hidden
          />
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold tracking-tight text-green-950">
              Thank you — your suggestion was received.
            </h2>
            {reference ? (
              <p className="mt-1.5 text-sm font-semibold text-green-900 tabular-nums">
                Reference: {reference}
              </p>
            ) : null}
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-green-950">
              BetterPagsanjan volunteers review submissions against official
              government documents before updating any page. This form does not
              send an application, payment, or complaint to the Municipality of
              Pagsanjan.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {pagePath ? (
                <ButtonLink href={pagePath} variant="primary" size="sm">
                  <ArrowLeft className="size-4 shrink-0" aria-hidden />
                  Back to {subject || "page"}
                </ButtonLink>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setReference(undefined);
                  setErrorMessage(null);
                  setErrorField(undefined);
                }}
              >
                Send another suggestion
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!deliveryEnabled ? (
        <div
          role="note"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
        >
          <p className="flex items-center gap-2 font-semibold">
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
            Online delivery not configured yet
          </p>
          <p className="mt-1">
            Submissions from this form cannot be delivered until the site
            maintainer enables server delivery on this deployment.
            {contactEmail ? (
              <>
                {" "}
                In the meantime, you can email{" "}
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-semibold text-amber-950 underline"
                >
                  {contactEmail}
                </a>
                .
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      {initialPath ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm">
          <p className="text-graphite">
            Regarding:{" "}
            <span className="font-semibold text-ink">
              {initialSubject || initialPath}
            </span>
          </p>
          <Link
            href={initialPath}
            className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-link hover:underline"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            Back to page
          </Link>
        </div>
      ) : null}

      <form
        method="POST"
        action="/api/corrections"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-xl border border-line bg-white p-5 sm:p-6"
      >
        {errorMessage ? (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm leading-relaxed text-red-900"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{errorMessage}</p>
          </div>
        ) : null}

        <fieldset className="space-y-2.5">
          <legend className="text-sm font-semibold text-ink">
            What are you submitting?
          </legend>
          <div className="grid gap-2.5">
            {CORRECTION_KINDS.map((option) => {
              const selected = kind === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors",
                    selected
                      ? "border-link bg-primary-50/70"
                      : "border-line bg-white hover:border-slate-400",
                  )}
                >
                  <input
                    type="radio"
                    name="kind"
                    value={option.value}
                    checked={selected}
                    onChange={() => setKind(option.value)}
                    className="mt-0.5 size-4 shrink-0 accent-link"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      {option.hint}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="suggest-subject"
            className="block text-sm font-semibold text-ink"
          >
            Page or topic{" "}
            <span className="font-normal text-muted">(required)</span>
          </label>
          <input
            ref={subjectRef}
            id="suggest-subject"
            name="subject"
            type="text"
            required
            minLength={CORRECTION_LIMITS.minSubject}
            maxLength={CORRECTION_LIMITS.maxSubject}
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              if (errorField === "subject") setErrorField(undefined);
            }}
            placeholder="e.g., Barangay Clearance, PNP Pagsanjan, Business Permit"
            aria-invalid={errorField === "subject" || undefined}
            className={cn(
              INPUT_CLASS,
              errorField === "subject" && "border-red-600",
            )}
          />
        </div>

        <div>
          <label
            htmlFor="suggest-path"
            className="block text-sm font-semibold text-ink"
          >
            Page path <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            ref={pagePathRef}
            id="suggest-path"
            name="pagePath"
            type="text"
            maxLength={CORRECTION_LIMITS.maxPath}
            value={pagePath}
            onChange={(event) => {
              setPagePath(event.target.value);
              if (errorField === "pagePath") setErrorField(undefined);
            }}
            placeholder="/services/barangay-clearance"
            aria-invalid={errorField === "pagePath" || undefined}
            aria-describedby="suggest-path-hint"
            className={cn(
              INPUT_CLASS,
              errorField === "pagePath" && "border-red-600",
            )}
          />
          <p id="suggest-path-hint" className="mt-1 text-xs text-muted">
            Pre-filled automatically when you click a correction link on any
            page.
          </p>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="suggest-details"
              className="block text-sm font-semibold text-ink"
            >
              What needs updating, verifying, or adding?{" "}
              <span className="font-normal text-muted">(required)</span>
            </label>
            <span className="text-xs text-muted tabular-nums">
              {details.length.toLocaleString("en-PH")} /{" "}
              {CORRECTION_LIMITS.maxDetails.toLocaleString("en-PH")}
            </span>
          </div>
          <textarea
            ref={detailsRef}
            id="suggest-details"
            name="details"
            required
            rows={5}
            minLength={CORRECTION_LIMITS.minDetails}
            maxLength={CORRECTION_LIMITS.maxDetails}
            value={details}
            onChange={(event) => {
              setDetails(event.target.value);
              if (errorField === "details") setErrorField(undefined);
            }}
            placeholder="Describe what is outdated or missing, and what the official record shows."
            aria-invalid={errorField === "details" || undefined}
            aria-describedby="suggest-details-hint"
            className={cn(
              INPUT_CLASS,
              "min-h-32 resize-y leading-relaxed",
              errorField === "details" && "border-red-600",
            )}
          />
          <p id="suggest-details-hint" className="mt-1 text-xs text-muted">
            Only include fees, contact numbers, or requirements you can point to
            in an official document or posted notice.
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface/70 p-4">
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-ink">
              Official or authoritative source{" "}
              <span className="font-normal text-muted">
                (optional, recommended)
              </span>
            </legend>

            <div>
              <label
                htmlFor="suggest-source-name"
                className="block text-sm font-medium text-ink"
              >
                Source name or document title
              </label>
              <input
                id="suggest-source-name"
                name="sourceName"
                type="text"
                maxLength={CORRECTION_LIMITS.maxSourceName}
                value={sourceName}
                onChange={(event) => setSourceName(event.target.value)}
                placeholder="e.g., 2026 Citizen's Charter, Municipal Ordinance, Barangay notice"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="suggest-source-url"
                className="block text-sm font-medium text-ink"
              >
                Official link (if published online)
              </label>
              <input
                ref={sourceUrlRef}
                id="suggest-source-url"
                name="sourceUrl"
                type="url"
                maxLength={CORRECTION_LIMITS.maxSourceUrl}
                value={sourceUrl}
                onChange={(event) => {
                  setSourceUrl(event.target.value);
                  if (errorField === "sourceUrl") setErrorField(undefined);
                }}
                placeholder="https://www.pagsanjanlaguna.com/..."
                aria-invalid={errorField === "sourceUrl" || undefined}
                className={cn(
                  INPUT_CLASS,
                  errorField === "sourceUrl" && "border-red-600",
                )}
              />
            </div>
          </fieldset>
        </div>

        {/* Honeypot anti-spam field — hidden from users and screen readers. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="suggest-website">Leave this field empty</label>
          <input
            id="suggest-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div className="space-y-4 border-t border-line pt-4">
          <p className="text-xs leading-relaxed text-muted">
            <strong className="font-semibold text-graphite">
              Do not include personal details, phone numbers, IDs, or private
              complaints.
            </strong>{" "}
            Submissions enter BetterPagsanjan&rsquo;s public volunteer review
            queue and are not sent to the Municipality of Pagsanjan.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2
                    className="size-4 shrink-0 animate-spin"
                    aria-hidden
                  />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="size-4 shrink-0" aria-hidden />
                  Send suggestion
                </>
              )}
            </Button>
            <p className="text-xs text-muted">
              No account needed · Reviewed before publishing
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
