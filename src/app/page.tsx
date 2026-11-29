import type { Metadata } from "next";
import { homeFaqs } from "@/data/faq";
import { siteConfig } from "@/data/site-config";
import { pageMetadata } from "@/lib/seo/metadata";
import { HeroStory } from "@/components/landing/HeroStory";
import { WhatWeDo } from "@/components/landing/WhatWeDo";
import { WorkGrid } from "@/components/landing/WorkGrid";
import { ServiceCards } from "@/components/landing/ServiceCards";
import { ApproachSlider } from "@/components/landing/ApproachSlider";
import { PillLink } from "@/components/landing/PillLink";
import { SectionHead } from "@/components/landing/SectionHead";
import { Testimonials } from "@/components/sections/Testimonials";
import { Faq } from "@/components/services/Faq";

export const metadata: Metadata = pageMetadata({
  title: "Taskelevate Studios | SaaS Animation, 3D Product Films & Interactive Websites",
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

/**
 * Home — ordered the way a buyer decides (2026-11-04, conversion pass):
 * the offer (hero, with a quote button on every step) → real work → the four services with starting prices (each
 * links to a page that sells on its own) → the mission → how it works → client words (when supplied) → questions.
 * The playful pieces (physics chips, studio renders) live on /lab.
 */
export default function HomePage() {
  return (
    <>
      <HeroStory />
      <div className="shell flex flex-col gap-[clamp(88px,9vw,140px)] pb-[clamp(88px,9vw,140px)] pt-[clamp(40px,4vw,64px)]">
        <section id="work" aria-labelledby="work-title" className="scroll-mt-24">
          <SectionHead id="work-title" eyebrow="The work" title="Real projects. Press play on any of them." rule={false} />
          <div className="mt-10 md:mt-14">
            <WorkGrid />
          </div>
        </section>
        <ServiceCards />
      </div>
      <WhatWeDo />
      <div className="shell flex flex-col gap-[clamp(88px,9vw,140px)] pb-[clamp(88px,9vw,140px)] pt-[clamp(40px,4vw,64px)]">
        <ApproachSlider />
        <Testimonials />
        <section aria-labelledby="home-faq-title">
          <SectionHead id="home-faq-title" eyebrow="Questions" title="What people ask before they start." action={<PillLink href="/contact">Get a quote</PillLink>} />
          <div className="mt-10 md:mt-14 lg:ml-[25%]">
            <Faq items={homeFaqs} />
          </div>
        </section>
      </div>
    </>
  );
}
