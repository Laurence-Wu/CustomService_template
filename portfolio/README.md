# Portfolio site — "Fieldstone Web Studio" (fictional concept demo)

This is a fictional concept demo for the agency that builds these templates, not a real
business. It's the one-page site selling the "72-Hour Local Business Website Sprint," and it
owns the **only** working contact backend in this repository this milestone.

## What's here

- A one-page site: hero, intended-customer profile, problems addressed, demo cards linking to
  the restaurant and appointment-service templates, fixed-scope deliverables, explicit
  exclusions, a 3-step process, configurable pricing, FAQ, and the audit-request form.
- `src/pages/api/contact.ts` — the one on-demand route (`export const prerender = false`) in
  the whole repo. Everything else here, and in the other two templates, is fully static.
- Print-friendly styling (`@media print` in `src/styles/global.css`) so the page works as a
  printable capability statement.

## The contact backend

The core logic lives in `src/lib/contact/handler.ts` as a single, dependency-injected function,
`handleContactSubmission(request, deps)`. It takes a real `Request` and a `ContactDeps` object
(fake Turnstile/email functions in tests, real ones in `src/pages/api/contact.ts`) — see
`tests/contact/handler.test.ts` for the full behavior matrix. This is deliberate: almost every
test exercises real logic without mocking `cloudflare:workers` at all.

Key behaviors:

- **No JSON support, no fetch-based enhancement.** The form is a plain HTML POST; the browser
  follows the resulting redirect natively. Success → `303` to `/contact/thank-you`. Validation
  failure, a filled honeypot (disguised as success), or a failed Turnstile check → `303` back to
  `/?submitted=error#contact` (this is a one-pager, so there's no separate `/contact` page). A
  small, non-inline script on the homepage reads that `?submitted=error` marker to show a
  banner — without JS, the visitor is simply back on the form and can retry.
- **A real send failure is never disguised as success.** If Resend actually fails, the route
  returns an honest `503` with the business phone number in the body — not a cheerful "thanks."
- **`DEPLOY_ENV` gates real email, hard-coded.** `resolveMailMode` in `src/lib/contact/mailer.ts`
  sends through Resend only when `DEPLOY_ENV === 'production'` — every other value (`development`,
  `ci`, `preview`, unset, or a typo) uses the mock transport instead. This is what makes "preview
  must never send to a real client inbox" true by construction.
- **Best-effort duplicate-submission guard.** There's no database in this project, so exact-once
  delivery isn't attempted — `src/pages/api/contact.ts` hashes the submitted name/email/message
  and uses the Workers Cache API (`caches.default`) to recognize the same submission arriving
  again within about 60 seconds (a double-click, a retried timeout) and skip a second Turnstile
  check and email send.

## Required environment variables

Two separate mechanisms, because they run at two different times:

- **`.env`** (build-time, `PUBLIC_*` only, baked into static HTML — see `.env.example`):
  `PUBLIC_SITE_URL`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_RESTAURANT_DEMO_URL`,
  `PUBLIC_SERVICE_DEMO_URL`.
- **`.dev.vars`** (Workers runtime, read via `cloudflare:workers` only inside
  `src/pages/api/contact.ts` — see `.dev.vars.example`): `TURNSTILE_SECRET_KEY`,
  `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `CONTACT_SUBJECT_PREFIX`,
  `DEPLOY_ENV`.

Neither file is committed. In Cloudflare Workers Builds, the `PUBLIC_*` build-time vars go in
the dashboard's build-variables section; the `.dev.vars` equivalents go in the Worker's runtime
"Variables and Secrets" (as secrets, via `wrangler secret put` or the dashboard) — set
`DEPLOY_ENV=preview` for the non-production environment and `DEPLOY_ENV=production` only for
the real production Worker.

Turnstile test keys used by the automated tests are Cloudflare's official always-pass pair:
sitekey `1x00000000000000000000AA` / secret `1x0000000000000000000000000000000AA`.

## Local setup

```
npm install
cp .env.example .env
cp .dev.vars.example .dev.vars
npm run dev
```

## Validation

```
npm run validate:fast   # format check, lint, typecheck, unit tests (incl. the DI contact-handler suite)
npm run validate:full   # validate:fast + production build + Playwright smoke tests
```

## Deploying

```
npm run predeploy   # fails if PUBLIC_SITE_URL is a placeholder, DEPLOY_ENV isn't "production", or any contact var is missing
npm run deploy       # predeploy, then `wrangler deploy`
```

### Cloudflare Workers Builds (dashboard)

Create a Worker service pointed at this repository with **root directory** set to `portfolio`
(if connecting the monorepo directly), build command `npm run build`, production branch `main`
→ `npx wrangler deploy`, other branches → `npx wrangler versions upload`.
