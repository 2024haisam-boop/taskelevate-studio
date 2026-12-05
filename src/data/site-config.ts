/**
 * Site-wide configuration.
 *
 * Optional business details come from environment variables so nothing is
 * invented; the ones the studio has given us are the defaults below (an env
 * var still overrides them). A value that is missing simply hides the related
 * UI (booking buttons, social links). See `.env.example`.
 */

function readUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function readEmail(value: string | undefined): string | null {
  if (!value) return null;
  const email = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** WhatsApp number in international form, digits only ("+92 300 1234567" → "923001234567"). */
function readWhatsApp(value: string | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export type AnalyticsProvider = "none" | "plausible" | "ga4";

function readAnalyticsProvider(value: string | undefined): AnalyticsProvider {
  return value === "plausible" || value === "ga4" ? value : "none";
}

// the live domain (taskelevate.studio redirects to www) — canonical links, sitemap and link-preview images use it
const siteUrl = (readUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://www.taskelevate.studio").replace(/\/$/, "");

export const siteConfig = {
  name: "Taskelevate Studios",
  shortName: "Taskelevate Studios",
  parentBrand: {
    name: "Taskelevate",
    url: "https://taskelevate.com",
  },
  url: siteUrl,
  tagline: "CRAFTING THE UNEXPECTED.",
  description:
    "SaaS animation, 3D product films, interactive websites and video editing — from one studio, with a fixed quote before anything starts. SaaS animation from $350, video editing from $50.",
  footerDescription: "Creative technology, motion, and digital experiences.",
  locale: "en_US",

  /** Calendly (or other) scheduling link. Book-a-call buttons render ONLY when set. */
  bookingUrl: readUrl(process.env.NEXT_PUBLIC_BOOKING_URL),

  /** Public contact email (the studio's, given 2026-12-05). Email links render ONLY when set. */
  contactEmail: readEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@taskelevate.com"),

  /** WhatsApp number in digits (the studio's, given 2026-12-05). WhatsApp buttons render ONLY when set. */
  whatsapp: readWhatsApp(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+447435577544"),

  /** Social profiles. Each link renders ONLY when its URL is set. */
  social: {
    instagram: readUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    linkedin: readUrl(process.env.NEXT_PUBLIC_LINKEDIN_URL),
  },

  /** Showreel video. The hero "Watch Reel" control renders ONLY when set. */
  showreel: {
    src: readUrl(process.env.NEXT_PUBLIC_SHOWREEL_URL) ?? (process.env.NEXT_PUBLIC_SHOWREEL_PATH || null),
    poster: process.env.NEXT_PUBLIC_SHOWREEL_POSTER || null,
  },

  analytics: {
    provider: readAnalyticsProvider(process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER),
    plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || null,
    plausibleScriptSrc: process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC || "https://plausible.io/js/script.js",
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID || null,
  },

  /**
   * Trust & proof content. These sections stay hidden until REAL material is
   * supplied — never fill them with invented content. See ASSETS_NEEDED.md.
   */
  proof: {
    team: [] as TeamMember[],
    clientReferences: [] as ClientReference[],
  },
} as const;

export interface TeamMember {
  name: string;
  role: string;
  /** Path under /public, e.g. "/team/jane.jpg" */
  photo: string;
  photoAlt: string;
}

export interface ClientReference {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Written permission obtained to publish this reference. */
  approved: true;
}

export type SiteConfig = typeof siteConfig;

/** A wa.me chat link with a pre-filled first message, or null when no number is configured. */
export function whatsappHref(text: string): string | null {
  if (!siteConfig.whatsapp) return null;
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`;
}
