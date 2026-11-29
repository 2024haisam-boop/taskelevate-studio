import type { ServiceSlug } from "./services";

/**
 * Client testimonials — REAL quotes only, supplied by the studio with permission to publish.
 *
 * These come from clients of the production team that delivers Taskelevate Studios projects, so the section is
 * headed that way ("From clients of our production team") — never present them as something they aren't.
 * Never write, paraphrase or "improve" a quote. Leave the array empty and the section stays hidden.
 */
export interface Testimonial {
  /** The client's words, exactly as given */
  quote: string;
  name: string;
  role?: string;
  company?: string;
  /** Where the review was left, e.g. "Upwork", "Fiverr", "Google", "Email" */
  source: string;
  /** Link to the original review, when public */
  sourceUrl?: string;
  /** Which service page(s) should show it (all pages when omitted) */
  service?: ServiceSlug;
}

export const testimonials: Testimonial[] = [];

export function testimonialsFor(slug?: ServiceSlug): Testimonial[] {
  return testimonials.filter((t) => !slug || !t.service || t.service === slug);
}
