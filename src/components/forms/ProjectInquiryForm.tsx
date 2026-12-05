"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, ArrowRight, Check, LoaderCircle, Mail, MessageCircle } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { getServiceByInquiryParam, inquiryServices, type InquiryService } from "@/data/services";
import { whatsappHref } from "@/data/site-config";
import { readAttribution } from "@/lib/analytics/attribution";
import { track } from "@/lib/analytics/track";
import { INQUIRY_INBOX, sendInquiry } from "@/lib/forms/formsubmit";
import { budgetOptions, inquirySchema, timelineOptions, type InquiryInput, type InquiryValues } from "@/lib/forms/inquiry-schema";
import { cn } from "@/lib/utils/cn";
import { BookingLink } from "@/components/ui/BookingLink";

interface Props {
  contactEmail: string | null;
  /** "compact": name, email, WhatsApp and a message, for the bottom of a service page */
  variant?: "full" | "compact";
  /** Pre-selected service (compact forms keep it fixed) */
  service?: InquiryService;
}

type Channel = "whatsapp" | "email";
type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; name: string; email: string }
  /** the brief couldn't be emailed: it's ready to send through the visitor's own WhatsApp or mail app instead */
  | { kind: "handoff"; name: string; channel: Channel; href: string }
  | { kind: "error"; message: string };

/** The brief as a plain message, for the WhatsApp / email hand-off. */
function composeBrief(v: InquiryValues) {
  const fields = [
    `Service: ${v.service}`,
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    v.phone && `WhatsApp / phone: ${v.phone}`,
    v.company && `Company: ${v.company}`,
    v.budget && `Budget: ${v.budget}`,
    v.timeline && `Timeline: ${v.timeline}`,
  ].filter(Boolean);
  return ["Hi Taskelevate Studios, I'd like a quote.", "", ...fields, "", v.message].join("\n");
}

/** Where a brief goes when it couldn't be emailed: WhatsApp first, then the visitor's mail app. */
function handoffFor(v: InquiryValues, contactEmail: string | null): { channel: Channel; href: string } | null {
  const text = composeBrief(v);
  const wa = whatsappHref(text);
  if (wa) return { channel: "whatsapp", href: wa };
  if (contactEmail) return { channel: "email", href: `mailto:${contactEmail}?subject=${encodeURIComponent(`Quote request — ${v.service}`)}&body=${encodeURIComponent(text)}` };
  return null;
}

/** Project inquiry form (brief §20). */
export function ProjectInquiryForm({ contactEmail, variant = "full", service }: Props) {
  const compact = variant === "compact";
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const started = useRef(false);
  const successRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput, unknown, InquiryValues>({
    resolver: zodResolver(inquirySchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", phone: "", company: "", budget: "", timeline: "", message: "", service },
  });

  useEffect(() => {
    startedAt.current = Date.now();
    if (service) return;
    // Pre-select the service when arriving from a service page (?service=<slug>)
    const param = new URLSearchParams(window.location.search).get("service");
    const svc = getServiceByInquiryParam(param);
    if (svc) setValue("service", svc.inquiryValue, { shouldDirty: false });
  }, [setValue, service]);

  useEffect(() => {
    if (status.kind === "success" || status.kind === "handoff") successRef.current?.focus();
    if (status.kind === "error") errorRef.current?.focus();
  }, [status]);

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    track("project_inquiry_started");
  };

  const handOff = (values: InquiryValues) => {
    const h = handoffFor(values, contactEmail);
    if (!h) return false;
    track("project_inquiry_submitted", { service: values.service, budget: values.budget || "unspecified", channel: h.channel });
    // open it straight away (still inside the click); the panel keeps a button in case it was blocked
    if (h.channel === "whatsapp") window.open(h.href, "_blank", "noopener,noreferrer");
    else window.location.href = h.href;
    setStatus({ kind: "handoff", name: values.name.split(" ")[0] ?? values.name, ...h });
    return true;
  };

  const onSubmit = async (values: InquiryValues) => {
    if (status.kind === "submitting") return;
    const first = values.name.split(" ")[0] ?? values.name;
    // spam traps: the hidden field filled in, or sent faster than a person can type — thanked, nothing sent
    const honeypot = (document.getElementById("inquiry-website") as HTMLInputElement | null)?.value ?? "";
    if (honeypot.trim() || (startedAt.current && Date.now() - startedAt.current < 2500)) {
      setStatus({ kind: "success", name: first, email: values.email });
      return;
    }
    setStatus({ kind: "submitting" });
    let sent = false;
    try {
      sent = await sendInquiry(values, readAttribution());
    } catch {
      sent = false; // offline, or FormSubmit unreachable
    }
    if (sent) {
      track("project_inquiry_submitted", { service: values.service, budget: values.budget || "unspecified", channel: "form" });
      setStatus({ kind: "success", name: first, email: values.email });
      return;
    }
    // never pretend: hand the brief to WhatsApp / the mail app when there is one, or say it wasn't sent
    if (handOff(values)) return;
    setStatus({ kind: "error", message: "Your brief couldn't be sent just now — please check your connection and try again." });
  };

  const card = cn("glass glass-strong rounded-[28px]", compact ? "p-5 sm:p-7" : "p-5 sm:p-7 md:p-10");

  if (status.kind === "success" || status.kind === "handoff") {
    const handoff = status.kind === "handoff" ? status : null;
    return (
      <div className={card} role="status">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-blue to-violet-bright text-white shadow-[0_12px_40px_-10px_rgb(168_85_247/0.8)]">
          {handoff?.channel === "whatsapp" ? <MessageCircle className="size-6" aria-hidden="true" /> : <Check className="size-6" aria-hidden="true" />}
        </span>
        <h2 ref={successRef} tabIndex={-1} className="mt-8 font-display text-display-sm font-medium text-fg outline-none">
          {handoff ? `Your brief is ready, ${status.name}.` : `Thank you, ${status.name}. Your brief is on its way.`}
        </h2>
        <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-fg-2">
          {handoff ? (
            handoff.channel === "whatsapp" ? (
              <>We&apos;ve opened WhatsApp with your brief filled in — just press send. If it didn&apos;t open, use the button below.</>
            ) : (
              <>We&apos;ve opened your email app with your brief filled in — just press send. If it didn&apos;t open, use the button below.</>
            )
          ) : (
            <>
              We&apos;ll review what you&apos;ve shared and reply to <span className="text-fg">{status.kind === "success" ? status.email : ""}</span> with
              questions or a fixed quote.
            </>
          )}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {handoff && (
            <a href={handoff.href} target={handoff.channel === "whatsapp" ? "_blank" : undefined} rel="noopener noreferrer" className="btn btn-accent btn-lg">
              {handoff.channel === "whatsapp" ? <MessageCircle className="size-4" aria-hidden="true" /> : <Mail className="size-4" aria-hidden="true" />}
              {handoff.channel === "whatsapp" ? "Open WhatsApp" : "Open email"}
            </a>
          )}
          <BookingLink location="inquiry_success" label="Book a call" />
          {!handoff && (
            <Link href="/work" className="btn glass btn-glass btn-lg">
              See more work
            </Link>
          )}
        </div>
      </div>
    );
  }

  const submitting = status.kind === "submitting" || isSubmitting;

  return (
    // before the script has loaded (a slow phone) a send still works: a plain POST to FormSubmit — never a GET that
    // would put the brief in the address bar
    <form
      noValidate
      method="post"
      action={`https://formsubmit.co/${INQUIRY_INBOX}`}
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      onFocusCapture={markStarted}
      className={card}
    >
      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="inquiry-website">Website</label>
        <input id="inquiry-website" name="_honey" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        <input type="hidden" name="_template" value="table" />
        <input type="hidden" name="_subject" value="New inquiry from the website" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TextField label="Name" required autoComplete="name" error={errors.name?.message} registration={register("name")} />
        <TextField
          label="Email"
          required
          type="email"
          inputMode="email"
          autoComplete="email"
          error={errors.email?.message}
          registration={register("email")}
        />
        <TextField
          label="WhatsApp / phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+1 555 123 4567"
          error={errors.phone?.message}
          registration={register("phone")}
        />
        {!compact && <TextField label="Company / Brand" autoComplete="organization" error={errors.company?.message} registration={register("company")} />}
      </div>

      {!compact && (
        <>
          <ChoiceGroup legend="Service" required error={errors.service?.message} className="mt-9">
            {inquiryServices.map((s) => (
              <Choice key={s} value={s} registration={register("service")} invalid={Boolean(errors.service)}>
                {s}
              </Choice>
            ))}
          </ChoiceGroup>

          <div className="mt-9 grid gap-9 lg:grid-cols-2 lg:gap-8">
            <ChoiceGroup legend="Budget" hint="Optional" error={errors.budget?.message}>
              {budgetOptions.map((b) => (
                <Choice key={b} value={b} registration={register("budget")} size="sm">
                  {b}
                </Choice>
              ))}
            </ChoiceGroup>
            <ChoiceGroup legend="When do you need it?" hint="Optional" error={errors.timeline?.message}>
              {timelineOptions.map((t) => (
                <Choice key={t} value={t} registration={register("timeline")} size="sm">
                  {t}
                </Choice>
              ))}
            </ChoiceGroup>
          </div>
        </>
      )}
      {compact && <input type="hidden" {...register("service")} />}

      <div className={compact ? "mt-6" : "mt-9"}>
        <TextField
          label="About your project"
          required
          multiline
          rows={compact ? 4 : 6}
          hint="What are you making, who is it for, and when do you need it?"
          error={errors.message?.message}
          registration={register("message")}
        />
      </div>

      {status.kind === "error" && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="mt-8 flex gap-3 rounded-2xl border border-red-400/25 bg-red-400/[0.06] p-4 text-[0.9rem] leading-relaxed text-fg-2 outline-none"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-300" aria-hidden="true" />
          <div>
            <p className="font-medium text-fg">{status.message}</p>
            {contactEmail && (
              <p className="mt-1">
                <a className="inline-flex items-center gap-1.5 text-fg underline underline-offset-4" href={`mailto:${contactEmail}`}>
                  <Mail className="size-3.5" aria-hidden="true" />
                  Email {contactEmail}
                </a>
              </p>
            )}
            <BookingLink location="contact_error" size="md" className="mt-3" />
          </div>
        </div>
      )}

      <div className={cn("flex flex-col-reverse items-stretch gap-5 border-t border-line sm:flex-row sm:items-center sm:justify-between", compact ? "mt-7 pt-6" : "mt-10 pt-8")}>
        <p className="text-[0.8rem] leading-relaxed text-fg-3">
          Fixed quote, no obligation. 
          See our{" "}
          <a href="/privacy" className="text-fg-2 underline underline-offset-4 hover:text-fg">
            privacy policy
          </a>
          .
        </p>
        <button type="submit" disabled={submitting} className="btn btn-accent btn-lg min-w-[220px] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Get my quote
              <ArrowRight className="btn-arrow size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------------- */

function TextField({
  label,
  required,
  hint,
  error,
  multiline,
  registration,
  type = "text",
  inputMode,
  autoComplete,
  placeholder,
  rows = 6,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  multiline?: boolean;
  registration: UseFormRegisterReturn;
  type?: string;
  inputMode?: "email" | "text" | "tel";
  autoComplete?: string;
  placeholder?: string;
  rows?: number;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy = [hint && hintId, error && errId].filter(Boolean).join(" ") || undefined;
  const base = cn(
    "block w-full rounded-2xl border bg-black/[0.035] px-4 text-[1rem] text-fg placeholder:text-fg-3",
    "transition-[border-color,background-color,box-shadow] duration-200",
    "hover:border-black/20 focus:border-violet-bright/80 focus:bg-black/[0.06] focus:shadow-[0_0_0_4px_rgb(168_85_247/0.18)] focus:outline-none",
    error ? "border-red-400/60" : "border-black/12",
  );
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[0.9rem] font-medium text-fg">
        <span>
          {label}
          {required && (
            <span className="ml-1 text-violet-bright" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {!required && <span className="label-mono text-fg-3">Optional</span>}
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-[0.85rem] text-fg-3">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(base, "mt-2.5 min-h-28 resize-y py-3.5 leading-relaxed")}
          {...registration}
        />
      ) : (
        <input
          id={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(base, "mt-2.5 h-14")}
          {...registration}
        />
      )}
      <FieldError id={errId} message={error} />
    </div>
  );
}

function ChoiceGroup({
  legend,
  required,
  hint,
  error,
  className,
  children,
}: {
  legend: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <fieldset className={className} aria-describedby={error ? `${id}-err` : undefined} aria-invalid={Boolean(error) || undefined}>
      <legend className="flex w-full items-baseline justify-between gap-3 text-[0.9rem] font-medium text-fg">
        <span>
          {legend}
          {required && (
            <span className="ml-1 text-violet-bright" aria-hidden="true">
              *
            </span>
          )}
          {required && <span className="sr-only"> (required)</span>}
        </span>
        {hint && <span className="label-mono text-fg-3">{hint}</span>}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      <FieldError id={`${id}-err`} message={error} />
    </fieldset>
  );
}

function Choice({
  value,
  registration,
  children,
  size = "md",
  invalid,
}: {
  value: string;
  registration: UseFormRegisterReturn;
  children: ReactNode;
  size?: "sm" | "md";
  invalid?: boolean;
}) {
  return (
    <label className="relative cursor-pointer">
      <input type="radio" value={value} className="peer sr-only" {...registration} />
      <span
        className={cn(
          "inline-flex items-center rounded-full border px-4 font-medium transition-[background-color,border-color,color,box-shadow] duration-200",
          size === "md" ? "min-h-12 text-[0.95rem]" : "min-h-11 text-[0.875rem]",
          invalid ? "border-red-400/50" : "border-black/12",
          // hover only lifts unselected chips (it used to turn a selected chip's text dark on its dark fill)
          "text-fg-2 peer-not-checked:hover:border-black/25 peer-not-checked:hover:text-fg",
          "peer-checked:border-transparent peer-checked:bg-fg peer-checked:text-bg",
          "peer-focus-visible:shadow-[0_0_0_3px_var(--color-bg),0_0_0_5px_#a855f7]",
        )}
      >
        {children}
      </span>
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={id} aria-live="polite" className={cn("text-[0.85rem] text-red-300", message ? "mt-2" : "sr-only")}>
      {message ? (
        <span className="inline-flex items-center gap-1.5">
          <AlertCircle className="size-3.5" aria-hidden="true" />
          {message}
        </span>
      ) : null}
    </p>
  );
}

