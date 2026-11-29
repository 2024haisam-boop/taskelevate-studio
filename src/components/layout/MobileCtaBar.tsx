"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { formatPrice, services } from "@/data/services";
import { whatsappHref } from "@/data/site-config";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

/**
 * Phones only: a bar pinned to the bottom of the screen with the two ways to start — a quote request and WhatsApp
 * (when configured). It stays out of the way where it would repeat or cover something: on /contact, during the
 * home hero, near the top of a page (the hero has its own buttons) and once the footer (its own CTA) is reached.
 */
export function MobileCtaBar() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const service = services.find((s) => pathname === s.href);
  const hidden = pathname === "/contact";

  useEffect(() => {
    if (hidden) return;
    const end = document.querySelector("[data-sheet-end]");
    const hero = document.querySelector(".hero-track");
    let pastHero = !hero, nearEnd = false, scrolled = false;
    const update = () => setShow(pastHero && scrolled && !nearEnd);
    const onScroll = () => {
      const s = window.scrollY > window.innerHeight * 0.6;
      if (s !== scrolled) {
        scrolled = s;
        update();
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === end) nearEnd = e.isIntersecting;
          if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        }
        update();
      },
      { rootMargin: "0px 0px 35% 0px" },
    );
    if (end) io.observe(end);
    if (hero) io.observe(hero);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, hidden]);

  if (hidden) return null;
  const quoteHref = service ? `/contact?service=${service.slug}` : "/contact";
  const wa = whatsappHref(service ? `Hi Taskelevate Studios, I'd like a quote for ${service.label}.` : "Hi Taskelevate Studios, I'd like a quote.");

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] pt-2 transition-[transform,opacity] duration-300 ease-[var(--ease-out-quart)] md:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <div className="glass glass-strong flex items-center gap-2 rounded-full p-1.5 shadow-[0_18px_40px_-18px_rgb(60_30_120/0.55)]">
        <Link
          href={quoteHref}
          tabIndex={show ? undefined : -1}
          onClick={() => track("quote_clicked", { location: "mobile_bar", service: service?.slug })}
          className="btn btn-accent min-h-11 flex-1"
        >
          {service ? `Get a quote · from ${formatPrice(service.price.from)}` : "Get a quote"}
        </Link>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? undefined : -1}
            onClick={() => track("whatsapp_clicked", { location: "mobile_bar" })}
            className="btn btn-primary min-h-11 px-4"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            <span className="sr-only">Chat on WhatsApp (opens WhatsApp)</span>
            <span aria-hidden="true">WhatsApp</span>
          </a>
        )}
      </div>
    </div>
  );
}
