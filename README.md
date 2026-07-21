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

Each project is independent — install and run them separately:

```
npm --prefix templates/restaurant install
npm --prefix templates/appointment-service install
npm --prefix portfolio install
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

Each project also exposes `predeploy` (fails if `PUBLIC_SITE_URL` is still the `https://example.com`
development fallback, or if `DEPLOY_ENV` isn't `production`) and `deploy` (`predeploy` then
`wrangler deploy`).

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
