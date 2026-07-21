# localbiz-web-kit

A starter kit for local-business websites, built on Astro 7 and deployed to Cloudflare Workers.

## Current milestone (Milestone 1)

This repository currently contains a first working slice of a larger plan:

1. `templates/restaurant` — a static Astro demo for a fictional food-cart/restaurant business.
2. `templates/appointment-service` — a static Astro demo for a fictional appointment-based local service.
3. `portfolio` — a one-page site for the agency that builds these, including the **one** working
   contact form in this repository.
4. `portfolio/src/pages/api/contact.ts` — the only backend route in the repo this milestone.
5. Basic automated tests (Zod config-schema tests, a dependency-injected contact-handler test suite,
   and one lightweight Playwright smoke spec per project).
6. Cloudflare Workers preview/production build configuration (`wrangler.jsonc` per project) and a
   validating GitHub Actions workflow.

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
│   ├── restaurant/
│   └── appointment-service/
├── portfolio/
├── package.json          # root convenience scripts only
└── .github/workflows/ci.yml
```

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

## Known limitations

- Only `portfolio` has a working contact form; the other two templates show static contact info.
- No scaffolding script yet for turning a template into a new client project — done by hand for now.
- No automated Lighthouse/accessibility CI — only incidental checks in the Playwright smoke specs.
