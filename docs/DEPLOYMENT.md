# Deployment — Vercel + www.taskelevate.studio

The parent site **taskelevate.com must remain untouched.** You only add the record(s) Vercel asks for on the
`studio` subdomain. Do not change the apex (`@`), `www`, MX or other existing records.

## 1. Push the code

The project root is `~/Developer/taskelevate-studio`, pushed to GitHub as
`github.com/2024haisam-boop/taskelevate-studio` (branch `main`, repo root = project root, so Vercel's **Root
Directory** stays empty). Import that repository in Vercel → Add New → Project, or deploy with the Vercel CLI:

```bash
npm i -g vercel
vercel          # first run links/creates the project (framework is auto-detected as Next.js)
vercel --prod
```

Build settings (defaults are correct): Install `npm install` · Build `npm run build` · Output: Next.js default ·
Node.js 20.x or newer.

## 2. Environment variables

Vercel → Project → Settings → Environment Variables. Copy keys from [`.env.example`](../.env.example).

Minimum for a fully working launch:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | optional — default `https://www.taskelevate.studio` (canonical links, sitemap, link previews). If it is set in Vercel it must be this |
| `NEXT_PUBLIC_BOOKING_URL` | your real Calendly link (optional — button hidden if empty) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional — default `+447435577544` (the studio's): WhatsApp buttons, the phone CTA bar, the form's fallback |
| `NEXT_PUBLIC_CONTACT_EMAIL` | optional — default `support@taskelevate.com` |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_LINKEDIN_URL` | optional |

`NEXT_PUBLIC_*` values are inlined at build time — **redeploy after changing them**.

## 3. Domain

The site is live on **www.taskelevate.studio**; `taskelevate.studio` redirects to it (308). Both are connected in
Vercel → Settings → Domains, which also issues the SSL certificates. Check:

```bash
curl -sI https://www.taskelevate.studio | head -1
curl -sI https://taskelevate.studio | grep -i location
```

## 4. Email delivery (FormSubmit)

The quote forms send each brief straight from the visitor's browser to **FormSubmit** (formsubmit.co), which emails
it to **taskelevate@gmail.com** (`INQUIRY_INBOX` in `src/lib/forms/formsubmit.ts`). No account, key or env variable.

1. **Activate once:** after deploying, send one test brief from the live `/contact` page. FormSubmit emails an
   "Activate Form" link to taskelevate@gmail.com (check Spam). Click it. FormSubmit keeps submissions until then (up
   to 30 days), so a brief sent before activation still arrives.
2. From then on every brief arrives as an email table (name, email, WhatsApp, service, budget, timeline, message,
   page, campaign) with Reply-To set to the visitor. Mark the first one "Not spam".
3. **Optional:** the activation email gives a random string. Put it in `INQUIRY_INBOX` instead of the address so the
   inbox isn't visible in the page source, and redeploy.

If FormSubmit can't be reached, the form never pretends: it hands the brief to WhatsApp / the mail app when those are
configured, or says it wasn't sent.

## 5. Post-launch checklist

- [ ] FormSubmit activated (§4) and a test brief arrived in taskelevate@gmail.com
- [ ] Book-a-call button opens the real Calendly page
- [ ] Footer social/email links are correct
- [ ] Replace or delete every `isExample` project
- [ ] `/sitemap.xml`, `/robots.txt` and page canonicals reference `https://www.taskelevate.studio`
- [ ] Share a link in a messaging app to confirm the Open Graph preview
- [ ] Run Lighthouse (mobile + desktop) on `/` and one service page; record real results in LOG.md
- [ ] Privacy policy & terms reviewed for your jurisdiction
