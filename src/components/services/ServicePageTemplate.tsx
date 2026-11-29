import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { getProjectsByCategory } from "@/data/projects";
import { formatPrice, getService, services, type ServiceSlug } from "@/data/services";
import { saasFilms } from "@/data/saas-films";
import { siteConfig } from "@/data/site-config";
import { isDeliveryConfigured } from "@/lib/forms/delivery";
import { TrackView } from "@/components/analytics/TrackView";
import { ProjectInquiryForm } from "@/components/forms/ProjectInquiryForm";
import { PillLink } from "@/components/landing/PillLink";
import { SectionHead } from "@/components/landing/SectionHead";
import { Testimonials } from "@/components/sections/Testimonials";
import { BookingLink } from "@/components/ui/BookingLink";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { DecodeText } from "@/components/ui/DecodeText";
import { Headline } from "@/components/ui/Headline";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { ProjectCard } from "@/components/work/ProjectCard";
import { FilmWall } from "@/components/work/FilmWall";
import { Faq } from "./Faq";
import { heroProjectSlugs, ServiceHeroMedia } from "./ServiceHeroMedia";

/** What every project gets, whatever its size — already promised elsewhere on the site (contact page, FAQs). */
const ASSURANCES = ["Fixed quote before any work starts", "Review rounds at every stage", "Delivered in every format you need"];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * A service page that works on its own — the page you send in a DM, a bio link or an ad (short links: /saas, /3d,
 * /web, /video). Built in the order a buyer decides: what it is and what it costs → real work → "that's my problem"
 * → price → how it works → their questions → a short form right there. All copy lives in data/services.ts.
 */
export function ServicePageTemplate({ slug }: { slug: ServiceSlug }) {
  const service = getService(slug);
  const { page, price } = service;
  // the films already playing in the hero aren't repeated below it
  const work = getProjectsByCategory(service.projectCategory).filter((p) => !heroProjectSlugs(service).includes(p.slug) && p.slug !== "saas-animation-films");
  const related = services.filter((s) => s.slug !== slug);
  const quoteHref = `/contact?service=${slug}`;
  const waMessage = `Hi Taskelevate Studios, I'd like a quote for ${service.label}.`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.label,
    description: page.metaDescription,
    url: `${siteConfig.url}${service.href}`,
    provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    serviceType: service.label,
    offers: { "@type": "Offer", price: price.from, priceCurrency: "USD", description: `From ${formatPrice(price.from)} · ${price.scope}` },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <>
      <TrackView event="service_viewed" props={{ service: slug }} />

      {/* 1 — what it is, who it's for, what it costs, and real work beside it */}
      <section aria-labelledby="page-title" className="relative isolate">
        <div className="shell pb-[clamp(64px,8vw,120px)] pt-[clamp(108px,12vw,168px)]">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-6">
              <p className="hero-fade label-mono text-fg-3" style={d(0)}>
                <DecodeText text={`Service ${service.index} / ${service.label}`} />
              </p>
              <Headline as="h1" id="page-title" text={page.headline} entrance className="mt-6 text-ed-xl md:mt-8" />
              <p className="hero-fade-up mt-7 max-w-xl text-lead text-fg-2" style={d(380)}>
                {page.subheading}
              </p>
              <p className="hero-fade-up mt-7 flex flex-wrap items-center gap-x-3 gap-y-2" style={d(480)}>
                <span className="tag-pill text-[0.85rem]">From {formatPrice(price.from)}</span>
                <span className="label-mono text-fg-2">{price.scope} · fixed quote first</span>
              </p>
              <div className="hero-fade-up mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap" style={d(560)}>
                <ButtonLink href={quoteHref} variant="accent" size="lg">
                  Get a quote
                </ButtonLink>
                <WhatsAppLink location={`service_${slug}_hero`} message={waMessage} />
                <BookingLink location={`service_${slug}_hero`} label="Book a call" />
              </div>
              <ul className="hero-fade-up mt-8 flex flex-col gap-2.5" style={d(640)} aria-label="Every project includes">
                {ASSURANCES.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 text-[0.95rem] text-fg-2">
                    <Check className="size-4 shrink-0 text-violet-bright" aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hero-fade-up lg:col-span-6" style={d(420)}>
              <ServiceHeroMedia service={service} />
            </div>
          </div>
        </div>
      </section>

      <div className="shell flex flex-col gap-[clamp(88px,9vw,140px)] pb-[clamp(88px,9vw,140px)]">
        {/* 2 — proof, straight away */}
        {(slug === "saas-animation" || work.length > 0) && (
        <section id="work" aria-labelledby="service-work-title">
          {slug === "saas-animation" ? (
            <>
              <SectionHead
                id="service-work-title"
                eyebrow="The work"
                title={`${saasFilms.length} SaaS films from our library. Press play on any of them.`}
                action={<PillLink href="/work/saas-animation-films">All {saasFilms.length} films</PillLink>}
              />
              <FilmWall films={saasFilms.slice(0, 6)} className="mt-12 md:mt-16" />
            </>
          ) : (
            <>
              <SectionHead
                id="service-work-title"
                eyebrow="The work"
                title="Real projects — press play."
                action={<PillLink href={`/work?category=${service.projectCategory}`}>All {service.label} work</PillLink>}
              />
              <div className="mt-12 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-2">
                {work.map((p, i) => (
                  <div key={p.slug} data-reveal="card" suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${i * 90}ms` }} className={i % 2 === 1 ? "md:mt-20" : undefined}>
                    <ProjectCard project={p} shape={i % 2 === 0 ? "landscape" : "portrait"} />
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
        )}

        {/* 3 — the buyer's problems, in their words */}
        <section aria-labelledby="problems-title">
          <SectionHead id="problems-title" eyebrow="Sound familiar?" title={page.forWho} />
          <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
            {page.problems.map((p, i) => (
              <li key={p.problem} className="flex flex-col rounded-[var(--radius-card)] bg-bg-2 p-6 md:p-8" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
                <span className="label-mono text-fg-3">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 font-display text-ed-title text-fg">{p.problem}</h3>
                <p className="mt-4 text-[1rem] leading-relaxed text-fg-2">{p.answer}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4 — price, in the open */}
        <section aria-labelledby="pricing-title">
          <SectionHead id="pricing-title" eyebrow="Pricing" title="A clear starting price, and a fixed quote before anything starts." />
          <div className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-10 rounded-[var(--radius-card)] bg-fg p-7 text-bg md:p-10 lg:col-span-5">
              <div>
                <p className="label-mono text-bg/70">Starting at</p>
                <p className="mt-4 font-display text-[clamp(3.5rem,2rem+6vw,6.5rem)] leading-[0.9]">{formatPrice(price.from)}</p>
                <p className="mt-3 text-[1.05rem] text-bg/80">{price.scope}</p>
                <ul className="mt-8 flex flex-col gap-3">
                  {page.starter.map((s) => (
                    <li key={s} className="flex gap-3 text-[1rem] leading-snug">
                      <Check className="mt-0.5 size-4 shrink-0 text-[#c4a8ff]" aria-hidden="true" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <ButtonLink href={quoteHref} variant="primary" size="lg">
                  Get your fixed quote
                </ButtonLink>
                <p className="mt-4 text-[0.875rem] text-bg/65">Bigger or longer? It&apos;s quoted per project — the price is fixed before we start.</p>
              </div>
            </div>
            <div className="rounded-[var(--radius-card)] bg-bg-2 p-7 md:p-10 lg:col-span-7">
              <p className="label-mono text-fg-3">What you can order</p>
              <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
                {page.deliverables.map((x) => (
                  <li key={x.title} className="border-t border-line py-5">
                    <h3 className="text-[1.05rem] font-medium text-fg">{x.title}</h3>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-fg-2">{x.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 5 — how it works */}
        <section aria-labelledby="process-title">
          <SectionHead id="process-title" eyebrow="How it works" title="From your first message to the final files." />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line md:mt-16 md:grid-cols-2 lg:grid-cols-5">
            {page.process.map((step, i) => (
              <li key={step.title} className="flex flex-col bg-bg p-6 md:p-7" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                <span className="font-display text-[2.25rem] leading-none text-fg-3">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 text-[1.05rem] font-medium text-fg">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-fg-2">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6 — real client words (hidden until supplied) */}
        <Testimonials service={slug} />

        {/* 7 — their questions */}
        <section aria-labelledby="faq-title">
          <SectionHead id="faq-title" eyebrow="Questions" title="Straight answers, before you commit to anything." />
          <div className="mt-10 md:mt-14 lg:ml-[25%]">
            <Faq items={page.faqs} />
          </div>
        </section>

        {/* 8 — ask for a quote without leaving the page */}
        <section id="quote" aria-labelledby="quote-title" className="grid gap-10 border-t border-bg-2 pt-7 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label-mono text-fg-3">Get a quote</p>
            <h2 id="quote-title" className="mt-6 font-display text-ed-lead text-fg">
              Tell us what you&apos;re making. You&apos;ll get a fixed quote.
            </h2>
            <p className="mt-5 max-w-md text-lead text-fg-2">
              {service.label} from {formatPrice(price.from)}. No obligation — if it&apos;s not a fit, we&apos;ll say so.
            </p>
            <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
              <WhatsAppLink location={`service_${slug}_form`} message={waMessage} />
              <BookingLink location={`service_${slug}_form`} label="Book a call" />
            </div>
          </div>
          <div className="lg:col-span-7">
            <ProjectInquiryForm variant="compact" service={service.inquiryValue} deliveryAvailable={isDeliveryConfigured()} contactEmail={siteConfig.contactEmail} />
          </div>
        </section>

        {/* 9 — the other services */}
        <nav aria-labelledby="related-services">
          <h2 id="related-services" className="label-mono text-fg-3">
            More from the studio
          </h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={r.href} className="group flex h-full flex-col justify-between gap-8 rounded-[var(--radius-card)] bg-bg-2 p-6 transition-colors hover:bg-bg-3 md:p-7">
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-display text-ed-title text-fg">{r.label}</span>
                    <ArrowUpRight className="size-5 shrink-0 text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[0.95rem] text-fg-2">{r.outcome}</span>
                    <span className="label-mono mt-3 block text-fg-3">From {formatPrice(r.price.from)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
