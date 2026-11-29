import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice, services } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import { PlayChips } from "@/components/landing/PlayChips";
import { StudioNotes } from "@/components/landing/StudioNotes";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { studioProcess } from "@/components/sections/ProcessSection";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { Testimonials } from "@/components/sections/Testimonials";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "The Studio",
  description:
    "Taskelevate Studios is the production studio of Taskelevate: one team for SaaS animation, 3D product films, interactive websites and video editing — with a fixed quote before anything starts.",
  path: "/about",
});

// how we work — each one is something a client can hold us to
const principles = [
  { title: "Built from your real product", text: "We animate your actual interface, model your actual product and cut your actual footage. No stock, no templates." },
  { title: "One fixed price, agreed first", text: "You get one fixed quote with the scope written down before anything starts. Nothing begins until you say yes." },
  { title: "Review at every stage", text: "Script, style frames, animation or build — you see each stage, so feedback lands early, where it's quickest to act on." },
  { title: "Made for where it's watched", text: "Every export is cut for its channel: widescreen for your site, vertical for reels, square for feeds." },
];

const tooling = [
  { k: "3D", v: "Blender for modelling, look development, animation and rendering" },
  { k: "Real-time", v: "Three.js and React Three Fiber for WebGL in the browser" },
  { k: "Motion", v: "GSAP and CSS for precise, performant interface motion" },
  { k: "Web", v: "Next.js, React and TypeScript for production front-ends" },
];

export default function AboutPage() {
  const { team } = siteConfig.proof;
  return (
    <>
      <PageHero
        label="The studio"
        headline={"ONE STUDIO FOR\nMOTION, 3D AND\nTHE *WEB.*"}
        headlineClassName="text-[clamp(2.25rem,9vw,8.5rem)] leading-[0.92] tracking-[-0.045em]"
        description={
          <>
            Taskelevate Studios is the production studio of{" "}
            <a href={siteConfig.parentBrand.url} target="_blank" rel="noopener noreferrer" className="text-fg underline underline-offset-4">
              Taskelevate
            </a>
            . One team plans, designs and produces SaaS animation, 3D product films, interactive websites and video — so
            your launch looks like it came from one place, because it did.
          </>
        }
      />

      {/* Mission */}
      <section aria-labelledby="mission" className="section-y border-t border-line">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <h2 id="mission" className="label-mono text-fg-3 lg:col-span-3 lg:pt-3" data-reveal suppressHydrationWarning>
            Our mission
          </h2>
          <p className="font-display text-[clamp(1.45rem,3.1vw,2.75rem)] font-medium leading-[1.18] tracking-[-0.025em] text-fg lg:col-span-9" data-reveal suppressHydrationWarning>
            People don&apos;t buy what they don&apos;t understand.{" "}
            <span className="text-violet-bright">We make products understood — and wanted.</span>{" "}
            <span className="text-fg-2">
              Animation explains the software, 3D shows the product, the website lets people explore it and the edit keeps
              them watching. One team does all four.
            </span>
          </p>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="disciplines-title" className="section-y border-t border-line bg-bg-2/40">
        <div className="container-x">
          <SectionHeading id="disciplines-title" label="What we make" headline={"FOUR SERVICES.\nONE *TEAM.*"} />
          <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:mt-20">
            {services.map((s, i) => (
              <li key={s.slug} data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${(i % 2) * 80}ms` }}>
                <Link
                  href={s.href}
                  data-glass-reflect
                  className="glass glass-subtle group flex h-full flex-col gap-10 rounded-[24px] p-7 transition-colors hover:bg-black/[0.05] md:p-9"
                >
                  <span className="flex items-center justify-between">
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-black/10 text-fg-2 transition-colors group-hover:text-violet-bright">
                      <ServiceIcon name={s.icon} className="size-5" />
                    </span>
                    <span className="label-mono text-fg-3">From {formatPrice(s.price.from)}</span>
                  </span>
                  <span>
                    <span className="flex items-center gap-2 font-display text-2xl font-semibold tracking-[-0.02em] text-fg md:text-3xl">
                      {s.label}
                      <ArrowUpRight className="size-5 text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
                    </span>
                    <span className="mt-3 block max-w-md text-[1rem] leading-relaxed text-fg-2">{s.outcome}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How we work */}
      <section aria-labelledby="method-title" className="section-y border-t border-line">
        <div className="container-x">
          <SectionHeading id="method-title" label="How we work" headline={"WHAT YOU CAN\nHOLD US *TO.*"} />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line md:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {principles.map((p, i) => (
              <li key={p.title} className="bg-bg p-7 md:p-8" data-reveal suppressHydrationWarning style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                <span className="label-mono text-fg-3">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-10 font-display text-xl font-semibold tracking-[-0.02em] text-fg">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-fg-2">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Process */}
      <section aria-labelledby="production-title" className="section-y border-t border-line bg-bg-2/40">
        <div className="container-x">
          <SectionHeading
            id="production-title"
            label="The process"
            headline={"FROM BRIEF\nTO *FILES.*"}
            description="Four steps — and the price is fixed at the second one."
          />
          <div className="mt-16 md:mt-24">
            <ProcessTimeline steps={studioProcess} />
          </div>
          <dl className="mt-20 grid gap-6 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {tooling.map((t) => (
              <div key={t.k} data-reveal suppressHydrationWarning>
                <dt className="label-mono text-fg-3">{t.k}</dt>
                <dd className="mt-3 text-[0.95rem] leading-relaxed text-fg-2">{t.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Team — rendered only when real photographs are supplied (site-config.ts → proof.team) */}
      {team.length > 0 && (
        <section aria-labelledby="team-title" className="section-y border-t border-line">
          <div className="container-x">
            <SectionHeading id="team-title" label="The team" headline={"THE PEOPLE\nBEHIND THE *WORK.*"} />
            <ul className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
              {team.map((m) => (
                <li key={m.name}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line">
                    <Image src={m.photo} alt={m.photoAlt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                  </div>
                  <p className="mt-3 font-medium text-fg">{m.name}</p>
                  <p className="text-sm text-fg-2">{m.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Client words (when supplied), the studio's own renders and experiments, and something to play with */}
      <div className="shell flex flex-col gap-[clamp(88px,9vw,140px)] border-t border-line pb-[clamp(40px,4vw,64px)] pt-[clamp(72px,8vw,120px)]">
        <Testimonials />
        <StudioNotes />
        <PlayChips />
      </div>

      <ContactCTA location="about_cta" />
    </>
  );
}
