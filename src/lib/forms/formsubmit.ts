import type { Attribution } from "@/lib/analytics/attribution";
import type { InquiryValues } from "./inquiry-schema";

/**
 * Inquiries are emailed by FormSubmit (formsubmit.co) — no account, no key. The visitor's browser posts the brief
 * straight to it as a plain form post (the way FormSubmit documents it; no CORS preflight).
 * The very first submission sends an "Activate Form" email to the inbox; FormSubmit keeps submissions until that
 * link is clicked (up to 30 days), so nothing is lost. After activation FormSubmit emails a random string: put it
 * here in place of the address to keep the inbox out of the page source.
 */
export const INQUIRY_INBOX = "taskelevate@gmail.com";

/** The brief as the email's rows, in order; empty ones are left out. */
function rows(v: InquiryValues, page: string, a: Attribution | null): [string, string][] {
  const campaign = [a?.utm_source, a?.utm_medium, a?.utm_campaign, a?.utm_content, a?.utm_term].filter(Boolean).join(" / ");
  const all: [string, string | undefined][] = [
    ["name", v.name],
    ["email", v.email],
    ["whatsapp", v.phone],
    ["company", v.company],
    ["service", v.service],
    ["budget", v.budget],
    ["timeline", v.timeline],
    ["message", v.message],
    ["sent from", page],
    ["campaign", campaign],
    ["first page", a?.landingPath],
    ["came from", a?.referrerHost],
  ];
  return all.filter((r): r is [string, string] => Boolean(r[1]));
}

/** Sends the brief; true once FormSubmit has it (delivered, or held until the form is activated). */
export async function sendInquiry(v: InquiryValues, attribution: Attribution | null): Promise<boolean> {
  const campaign = attribution?.utm_campaign ? ` · ${attribution.utm_campaign}` : "";
  const body = new URLSearchParams([
    ...rows(v, window.location.pathname, attribution),
    ["_subject", `New inquiry — ${v.service} — ${v.name}${campaign}`],
    ["_replyto", v.email],
    ["_template", "table"],
    ["_url", window.location.href],
  ]);
  const res = await fetch(`https://formsubmit.co/ajax/${INQUIRY_INBOX}`, { method: "POST", headers: { Accept: "application/json" }, body });
  const data = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
  return res.ok && data !== null && (String(data.success) === "true" || /activat/i.test(String(data.message ?? "")));
}
