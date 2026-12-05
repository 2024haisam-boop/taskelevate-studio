# ASSETS NEEDED — Taskelevate Studios

Everything below is genuinely missing. The site already works without it — each item's UI stays hidden or shows a
clearly-labelled placeholder until you supply the real thing.

| # | Asset / credential | Where it goes | Until then |
|---|---|---|---|
| 1 | **Portfolio projects** — title, category, short description, hero image (~2400px), optional 6–10s muted preview loop (≤ 4 MB MP4), full video + captions (.vtt), gallery images, services, year, client name **with permission**, objectives, process, real outcomes | `public/projects/<slug>/`, `public/posters/`, entries in `src/data/projects.ts` | 8 generated "Example" slots (badged, noindex) |
| 2 | **Activate FormSubmit once**: send a test brief from the live /contact page, then click "Activate Form" in taskelevate@gmail.com (check Spam) | nothing in code — docs/DEPLOYMENT.md §4 | Briefs are held by FormSubmit (30 days) until activated |
| 2b | ✅ **WhatsApp number** — +44 7435 577544 (given 2026-12-05) | default in `src/data/site-config.ts` | — |
| 3 | **Calendly link** (real scheduling URL) | `NEXT_PUBLIC_BOOKING_URL` | All "Book a Discovery Call" buttons hidden |
| 4 | ✅ **Public contact email** — support@taskelevate.com (given 2026-12-05) | default in `src/data/site-config.ts` | — |
| 5 | **Instagram + LinkedIn URLs** | `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_LINKEDIN_URL` | Social links hidden |
| 6 | **Showreel** video (+ poster) | `public/media/` + `NEXT_PUBLIC_SHOWREEL_PATH` / `_POSTER` (or a URL) | No "Watch Reel" button |
| 7 | **Vector logo source** (SVG/AI/Figma) for the icon and both wordmarks | `public/brand/` | Using the supplied 800px PNGs (crisp up to ~260px wide). Fine for nav/footer/OG; needed for very large or print use |
| 8 | **Team photos + names/roles** (optional) | `public/team/` + `siteConfig.proof.team` | Team sections hidden |
| 9 | **Testimonials** — exact quotes from clients of the production team, with name, role/company, source (Upwork, Fiverr, Google…) and permission | `src/data/testimonials.ts` | Testimonial sections hidden — none are invented |
| 9b | **Starting-price details** — what $350 / $350 / $1,447 / $50 include, typical turnaround, revision rounds, payment terms, file ownership | `src/data/services.ts` (`price`, `starter`, FAQs) | Pages say "fixed in your quote" |
| 10 | **Analytics decision** (Plausible recommended — cookie-less) | `NEXT_PUBLIC_ANALYTICS_PROVIDER` (+ domain / GA4 id) | No trackers load; events log in dev only |
| 11 | **Legal review** of `/privacy` and `/terms` | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` | Template text that accurately describes the site's behaviour |

## Logo usages already produced (from the real supplied files — not redrawn)
- `public/brand/taskelevate-logo-white.png` — white wordmark + original gradient icon (dark backgrounds)
- `public/brand/taskelevate-logo-dark.png` — original dark wordmark (light backgrounds)
- `public/brand/taskelevate-icon.png` — icon only; `src/app/icon.png`, `apple-icon.png`, `favicon.ico`
- "STUDIOS" is set as live text beside (nav) or beneath (footer, OG image) the wordmark.
- Originals preserved untouched in `public/brand/source/`.
