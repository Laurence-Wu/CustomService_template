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
  `ci`, `preview`, unset, or a typo) uses the mock transport instead. `DEPLOY_ENV` is a plain,
  non-secret value committed directly in `wrangler.jsonc`'s `vars` per named environment (`preview`
  → `"preview"`, `production` → `"production"`), not something set by hand at deploy time — see
  "Preview vs. production" below. This is what makes "preview must never send to a real client
  inbox" true by construction, not by convention.
- **Best-effort duplicate-submission guard.** There's no database in this project, so exact-once
  delivery isn't attempted — `src/pages/api/contact.ts` hashes the submitted name/email/message
  and uses the Workers Cache API (`caches.default`) to recognize the same submission arriving
  again within about 60 seconds (a double-click, a retried timeout) and skip a second Turnstile
  check and email send.

## Required environment variables

Three separate mechanisms, because they're visible at three different times and this project
does not assume otherwise:

- **`.env`** (build-time, `PUBLIC_*` only, baked into static HTML at `astro build` — see
  `.env.example`): `PUBLIC_SITE_URL`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_RESTAURANT_DEMO_URL`,
  `PUBLIC_SERVICE_DEMO_URL`. Checked by `npm run predeploy` (`scripts/check-deploy-env.mjs`),
  which only ever validates build-time values — it cannot see runtime secrets and doesn't try to.
- **`wrangler.jsonc`'s committed `vars`** (non-secret, safe to commit, one value per named
  environment): just `DEPLOY_ENV` — `"development"` at the top level (bare `wrangler dev`),
  `"preview"` under `env.preview`, `"production"` under `env.production`.
- **Workers runtime secrets** (never committed — via `.dev.vars` locally, `wrangler secret put
<NAME> --env <preview|production>` or the Cloudflare dashboard otherwise; see
  `.dev.vars.example`): `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`,
  `CONTACT_FROM_EMAIL`, `CONTACT_SUBJECT_PREFIX`. These are declared as **required** per
  environment in `wrangler.jsonc`'s `secrets.required` — `wrangler deploy` / `wrangler versions
upload` refuse to proceed if one is missing on the target Worker. Note `RESEND_API_KEY` is
  required for `production` but deliberately **not** for `preview` (see below).

In Cloudflare Workers Builds, the `PUBLIC_*` values go in the dashboard's build-time
"environment variables" section; the runtime secrets go in each environment's own "Variables and
Secrets" panel (or via `wrangler secret put ... --env preview` / `--env production`).

Turnstile test keys used by the automated tests are Cloudflare's official always-pass pair:
sitekey `1x00000000000000000000AA` / secret `1x0000000000000000000000000000000AA`.

## Preview vs. production are separate Worker services

`wrangler.jsonc` declares two named environments, each deploying as its **own** Worker with its
own independent secrets store — not one Worker reused with different vars:

- `env.preview` → Worker name `localbiz-portfolio-preview`, `DEPLOY_ENV=preview`. Its
  `secrets.required` list **omits `RESEND_API_KEY` on purpose** — `DEPLOY_ENV=preview` already
  forces the mock mail transport (see `resolveMailMode` above), so the preview Worker
  structurally has no use for a real Resend key. Never set one on it.
- `env.production` → Worker name `localbiz-portfolio`, `DEPLOY_ENV=production`. Its
  `secrets.required` list includes the real `RESEND_API_KEY` — this is the only place real email
  is ever sent from.

Deploy each independently: `wrangler deploy --env preview` / `wrangler deploy --env production`
(Cloudflare Workers Builds wires these to branch pushes automatically once configured — see
below).

## Local setup

Use `npm ci` for normal setup (installs exactly what's in `package-lock.json`, deterministic).
Reach for plain `npm install` only when you're intentionally adding or updating a dependency.

```
npm ci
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
npm run predeploy   # fails if PUBLIC_SITE_URL or PUBLIC_TURNSTILE_SITE_KEY is a placeholder/unset — build-time checks only
npm run deploy       # predeploy, then `wrangler deploy` (defaults to the production environment)
```

`predeploy` cannot and does not check runtime secrets (see "Required environment variables"
above) — if one is missing, `wrangler deploy`/`wrangler versions upload` itself will refuse to
proceed, per `secrets.required` in `wrangler.jsonc`.

### Cloudflare Workers Builds (dashboard)

Create a Worker service pointed at this repository with **root directory** set to `portfolio`
(if connecting the monorepo directly), build command `npm run build`. Configure it with two
environments matching `wrangler.jsonc`: production branch `main` → `npx wrangler deploy --env
production`, other branches → `npx wrangler versions upload --env preview`.
