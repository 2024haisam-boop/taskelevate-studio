import { testimonialsFor } from "@/data/testimonials";
import type { ServiceSlug } from "@/data/services";
import { SectionHead } from "@/components/landing/SectionHead";

/**
 * Real client words (data/testimonials.ts). Renders nothing until real quotes are supplied — the heading says whose
 * clients they are.
 */
export function Testimonials({ service, className }: { service?: ServiceSlug; className?: string }) {
  const items = testimonialsFor(service).slice(0, 6);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="testimonials-title" className={className}>
      <SectionHead id="testimonials-title" eyebrow="From clients of our production team" title="What it's like to work with us, in their words." />
      <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <li key={`${t.name}-${t.quote.slice(0, 24)}`} className="flex flex-col justify-between gap-8 rounded-[var(--radius-card)] bg-bg-2 p-6 md:p-8">
            <blockquote className="font-display text-[1.35rem] leading-[1.25] text-fg">&ldquo;{t.quote}&rdquo;</blockquote>
            <p className="text-[0.9rem] text-fg-2">
              <span className="block font-medium text-fg">{t.name}</span>
              {[t.role, t.company].filter(Boolean).join(", ")}
              <span className="label-mono mt-2 block text-fg-3">
                {t.sourceUrl ? (
                  <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">
                    Review on {t.source}
                  </a>
                ) : (
                  `Via ${t.source}`
                )}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
