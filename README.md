# localbiz-web-kit

A starter kit for local-business websites, built on Astro 7 and deployed to Cloudflare Workers.

## Current milestone (Milestone 1)

This repository currently contains a first working slice of a larger plan:

1. `templates/restaurant` — a static Astro demo for "Rolling Skillet," a fictional food-cart
   business (fictional concept demo — not a real business).
2. `templates/appointment-service` — a static Astro demo for "Steady Hands Barbershop," a
   fictional appointment-based local service (fictional concept demo — not a real business).
3. `portfolio` — a one-page site for "Fieldstone Web Studio," the fictional agency that builds
   these, including the **one** working contact form in this repository.
4. `portfolio/src/pages/api/contact.ts` — the only backend route in the repo this milestone.
5. Basic automated tests (Zod config-schema tests, a dependency-injected contact-handler test
   suite with a full behavior matrix, and Playwright smoke specs per project).
6. Cloudflare Workers preview/production build configuration (`wrangler.jsonc` per project) and a
   validating GitHub Actions workflow (`.github/workflows/ci.yml`) that runs all three projects'
   `validate:full` on every push/PR.

### Deferred until a paid pilot is confirmed

A `new-client.mjs` scaffolding script, exhaustive client-facing documentation and a legal
agreement package, Lighthouse CI, and duplicating the contact backend into the restaurant and
service templates (they currently show static contact info only — phone/email/directions links,
no form). These are real gaps, not oversights: building them out before a paying client needs
them isn't worth the maintenance cost yet.

## Architecture

- **Astro 7**, strict TypeScript, `output: 'static'` everywhere except the one on-demand contact
  route (`export const prerender = false`).
- **`@astrojs/cloudflare`** adapter targeting Cloudflare Workers (not Pages).
- **Zod v4** typed configuration, validated at import time — a bad `site.config.ts` fails the
  build immediately with a field-identifying error message.
- **No shared runtime package.** Each of the three projects owns its own copies of its schema,
  contact-handling, and styling code, with real semver dependency ranges. This is deliberate: any
  of these projects must keep building if copied out of this monorepo on its own.
- **No npm workspaces.** Root scripts fan out with `npm --prefix <dir> run <script>` so the build
  system stays transparent and each project keeps a fully self-contained lockfile.

## Repository layout

```
localbiz-web-kit/
├── templates/
│   ├── restaurant/             # "Rolling Skillet" — static, no backend
│   └── appointment-service/    # "Steady Hands Barbershop" — static, no backend
├── portfolio/                  # "Fieldstone Web Studio" — static + the one /api/contact route
├── package.json                 # root convenience scripts only
└── .github/workflows/ci.yml     # validate:full × 3 projects, on push/PR
```

Each of the three projects is a fully independent Astro project: its own `package.json`,
`package-lock.json`, `astro.config.mjs`, `wrangler.jsonc`, tests, and README.

## Local setup

Each project is independent — install and run them separately. Use `npm ci` (installs exactly
what's in `package-lock.json`, deterministic) rather than `npm install` for normal setup; reach
for plain `npm install` only when you're intentionally adding or updating a dependency:

```
npm --prefix templates/restaurant ci
npm --prefix templates/appointment-service ci
npm --prefix portfolio ci
```

Or use the root convenience scripts:

```
npm run dev:restaurant
npm run dev:service
npm run dev:portfolio
```

## Validation

```
npm run validate:fast   # format check, lint, typecheck, unit tests — no build/e2e
npm run validate:full   # validate:fast + production build + e2e smoke tests
```

Each project also exposes `predeploy` (fails if `PUBLIC_SITE_URL` — and, in the portfolio's case,
`PUBLIC_TURNSTILE_SITE_KEY` — is still a development placeholder) and `deploy` (`predeploy` then
`wrangler deploy`). `predeploy` only ever checks build-time values; it cannot see Workers runtime
secrets and doesn't try to — see "Go-live hardening" below.

`validate:fast`/`validate:full` also run `check:consistency` and `test:scripts` first (see
"Go-live hardening" below) — a drift in a frozen shared file or a missing security header fails
the build before any of the three projects are even touched.

## Deployment

Each of the three projects deploys as its own Cloudflare Worker. See each project's own README for
its `wrangler.jsonc` and required environment variables. Cloudflare Workers Builds dashboard setup
(three services, one per project directory, bound to this one repository) is documented in
`portfolio`'s README since it's the only project with secrets to configure this milestone.

## Form architecture (portfolio only)

`portfolio/src/lib/contact/handler.ts` exposes a single dependency-injected function,
`handleContactSubmission(request, deps)`, that contains the entire decision tree (origin check,
body-size guard, honeypot, Zod validation, Turnstile, email). Tests inject fake `deps` instead of
mocking `cloudflare:workers` — see `portfolio/tests/contact/handler.test.ts` for the full matrix,
and `portfolio/README.md` for the details (redirect-only flow, no JSON, the `DEPLOY_ENV`
production-only email gate, and the 503-on-real-failure behavior).

## Testing

Each project has `tests/unit` (Zod schema tests), and the portfolio additionally has
`tests/contact` (the DI-based contact-handler suite plus focused tests for the Turnstile/Resend
network calls and the idempotency hash) and `tests/e2e` (Playwright). Run `npm test` inside a
project for just the unit tests, or `npm run validate:full` for everything including a real
production build and the e2e suite.

## Go-live hardening

Four rules that keep this repo safe to actually deploy, enforced by code and/or committed config
— not just convention:

- **Duplicated files are intentionally frozen.** `src/config/common.schema.ts` and
  `src/lib/format.ts` are deliberately identical across `templates/restaurant`,
  `templates/appointment-service`, and `portfolio` (see "No shared runtime package" above — this
  is what lets any of them keep building if copied out standalone). `npm run check:consistency`
  (wired into `validate:fast`/`validate:full` via `scripts/check-consistency.mjs`) hashes each
  file (normalized: CRLF→LF, trailing whitespace stripped) and fails, naming the exact project and
  file, if the three copies ever drift apart. If you need to change one, change all three and
  re-run the check — don't extract a shared package until real client work reveals what's
  genuinely invariant across templates.
- **Preview can never send through the production Resend credential.** `portfolio`'s
  `resolveMailMode` (`src/lib/contact/mailer.ts`) sends real email only when `DEPLOY_ENV ===
  'production'` — every other value uses a mock transport. `DEPLOY_ENV` itself is a plain,
  non-secret value committed per environment in `portfolio/wrangler.jsonc`'s `vars`
  (`"preview"`/`"production"`), not something set by hand.
  `wrangler.jsonc`'s `env.preview.secrets.required` also simply doesn't list `RESEND_API_KEY` —
  the preview Worker has no structural need for a real key, so none should ever be set on it.
- **Preview and production are separate Worker services**, not one service reused with different
  vars: `portfolio/wrangler.jsonc` declares `env.preview` (Worker name
  `localbiz-portfolio-preview`) and `env.production` (Worker name `localbiz-portfolio`) as
  distinct named Wrangler environments, each with its own independent secrets store.
- **Runtime secrets and build-time variables are configured separately, on purpose.**
  `PUBLIC_*` values (`.env`) are baked into static HTML at `astro build` time. Workers runtime
  secrets (`.dev.vars` locally; `wrangler secret put`/dashboard otherwise) are read only inside
  the one on-demand route via `cloudflare:workers`, and are declared as required per environment
  in `wrangler.jsonc`'s `secrets.required` — `wrangler deploy`/`wrangler versions upload` refuse to
  proceed if one is missing. `predeploy` scripts only ever validate the build-time half; they
  don't assume runtime secrets are visible during a build, because they aren't guaranteed to be.

Also verified: a legitimate same-origin contact-form submission works correctly from a preview-style
`*.workers.dev` hostname, not just a production custom domain — the origin check compares against
whatever origin the request actually arrived on, computed per-request, never a hardcoded domain
(see `portfolio/tests/contact/handler.test.ts`). Every hand-built response from the one on-demand
route (405 method-not-allowed, the 303 redirect, and the 503 service-unavailable page) sets the
same security headers as `public/_headers` manually, since Cloudflare's static-asset headers file
doesn't cover Worker-generated responses (see `portfolio/src/lib/contact/csp-static.ts`).

## Known limitations

- Only `portfolio` has a working contact form; the other two templates show static contact info.
- No scaffolding script yet for turning a template into a new client project — done by hand for now.
- No automated Lighthouse/accessibility CI — only incidental checks in the Playwright smoke specs.
- `caches.default` (the Workers Cache API used for the contact form's idempotency guard) is typed
  via a local cast in `portfolio/src/pages/api/contact.ts` — TypeScript's DOM lib's `CacheStorage`
  type shadows the Workers runtime one and doesn't expose `.default`, so this is worked around
  locally rather than fixed globally.
- Astro's Cloudflare adapter logs "Enabling sessions with Cloudflare KV" during build for all
  three projects. This is informational only — none of them use Astro sessions, no KV namespace
  is declared in any committed `wrangler.jsonc`, and nothing is actually provisioned by a normal
  `wrangler deploy` from this repository.
