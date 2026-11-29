import "server-only";

/** The studio inbox that receives inquiries unless CONTACT_TO_EMAIL names others. */
const DEFAULT_TO = "taskelevate@gmail.com";
/** Resend's shared sender works with no domain set up, but it only delivers to the email the Resend account was
 *  created with — that account must be the inbox above. Once a domain is verified in Resend, set CONTACT_FROM_EMAIL
 *  to an address on it (then any inbox can receive). */
const DEFAULT_FROM = "Taskelevate Studios <onboarding@resend.dev>";

/** Email delivery is available once RESEND_API_KEY is set; the inbox and sender have working defaults. */
export function getDeliveryConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const to = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO;
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
  return { apiKey, to: to.split(",").map((s) => s.trim()).filter(Boolean), from };
}

export function isDeliveryConfigured(): boolean {
  return getDeliveryConfig() !== null;
}
